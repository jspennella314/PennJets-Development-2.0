import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Card from '../../common/Card/Card';
import Button from '../../common/Button/Button';
import { blogApi } from '../../../services/blogApi';
import { isHydrating, prerendered, record } from '../../../services/pageData';
import {
  CATEGORIES, categoryFor, formatNoteDate, hasCategory, noteThumbnail, showsUnderCategory,
} from '../../../utils/marketNotes';
import { readListMemory, writeListMemory } from './listMemory';

const NEWSLETTER_API = 'https://www.pennforce.pennjets.com/api/public/newsletter/subscribe';

// Ten cards at a time from the list the page already holds (WO-4.59). Since
// WO-4.64 there is no button: the next ten appear as the reader nears the end
// of the list (a sentinel within about one screen of the viewport), or
// tabs into the last card, until every note is shown.
export const PAGE_SIZE = 10;
// How far below the viewport the sentinel counts as "near": one screen.
export const REVEAL_MARGIN = '0px 0px 100% 0px';
// Cards whose picture can be on the first screen at some width (one column at
// 390, three at 1280) load at once; the rest are lazy.
const EAGER_THUMBNAILS = 3;

const BlogList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // A prerendered index carries its first ten notes, the count and the
  // categories that have notes (WO-4.60). The hydration render starts from
  // them, with no chip selected, because that is the HTML on the page; a
  // ?category= in the address is applied straight after mount.
  const [shipped] = useState(() => prerendered('index') || null);
  const [mounted, setMounted] = useState(() => !isHydrating());
  useEffect(() => { setMounted(true); }, []);

  const activeSlug = mounted ? searchParams.get('category') : null;
  const activeCategory = CATEGORIES.find((c) => c.slug === activeSlug) || null;

  const [allPosts, setAllPosts] = useState(() => shipped?.posts || []);
  // True until the whole list replaces the shipped first page.
  const [partial, setPartial] = useState(() => !!shipped);
  const [loading, setLoading] = useState(() => !shipped);
  // How many cards are shown. A return to this history entry (Back from a
  // note) starts from the count it left with; anything else from ten. The
  // hydration render is always ten, because that is the HTML on the page;
  // a remembered count is applied straight after it. WO-4.64.
  const [visible, setVisible] = useState(() => {
    if (isHydrating()) return PAGE_SIZE;
    const memory = readListMemory();
    return memory ? Math.max(PAGE_SIZE, memory.count) : PAGE_SIZE;
  });
  // The scroll position to put back once the remembered cards are on the
  // page; null when there is nothing to restore.
  const [pendingScroll, setPendingScroll] = useState(() => (isHydrating() ? null : readListMemory()?.scrollY ?? null));
  // The polite live region's sentence after a reveal.
  const [announcement, setAnnouncement] = useState('');
  const sentinelRef = useRef(null);
  const revealedRef = useRef(false);

  // Newsletter form state
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Bot trap - must stay empty
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: '', message: '' });

  // The full list, kept so the filter bar only offers categories that have
  // notes, and so counts do not depend on the filtered request. Paged, so
  // every note is here, not the route's default 10 (WO-4.40).
  //
  // The build's own list renders first (it ships with the page and answers
  // at once), then the CRM's replaces it when getAllPosts says it is the
  // same or newer; otherwise the build's stays. So the prerendered index
  // and the first client render agree, and the CRM being down or stale
  // never shows fewer notes than the build. WO-4.48.
  useEffect(() => {
    let cancelled = false;
    // An empty answer never replaces notes already on the page.
    const take = (list) => {
      if (cancelled || (shipped && list.length === 0)) return;
      setAllPosts(list);
      setPartial(false);
    };
    blogApi
      .getAllPosts(undefined, undefined, {
        onBuildList: (list) => { take(list); if (!cancelled) setLoading(false); },
      })
      .then(take)
      .catch((error) => { if (!cancelled) console.error('Error loading Market Notes:', error); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [shipped]);

  // A chip filters the list already held: one list read per visit, none for
  // a category and none for a reveal. A note with no category shows under
  // every chip (plan row S4). Until WO-4.59 each chip was its own
  // ?category= request to the CRM (WO-4.31).
  const posts = activeSlug
    ? allPosts.filter((post) => showsUnderCategory(post, activeSlug))
    : allPosts;
  const shown = posts.slice(0, visible);
  // While only the shipped first page is here, the count is the one it
  // carried, so "26 notes" does not flicker in.
  const count = partial && !activeSlug ? Math.max(shipped.total, posts.length) : posts.length;
  // More notes than cards shown: the sentinel is in the page. Read from the
  // count, which the prerender and the hydration render agree on, so the
  // static HTML and the first render match.
  const hasMore = !loading && shown.length < count;
  // A reveal can happen: the notes are held, not only the shipped first ten.
  const canReveal = hasMore && !partial && shown.length < posts.length;

  // Each history entry is its own list. A chip pushes a new entry and starts
  // again at ten; Back to an entry this list left restores its count and
  // scroll. The first entry keeps what the first render chose. WO-4.64.
  const firstEntry = useRef(true);
  useEffect(() => {
    if (!mounted) return;
    const memory = readListMemory();
    if (memory) {
      setVisible(Math.max(PAGE_SIZE, memory.count));
      setPendingScroll(memory.scrollY);
    } else if (!firstEntry.current) {
      setVisible(PAGE_SIZE);
      setPendingScroll(null);
    }
    firstEntry.current = false;
  }, [mounted, location.key]);

  // Put the scroll back once the remembered cards are rendered.
  useEffect(() => {
    if (pendingScroll === null || loading) return;
    if (shown.length < Math.min(visible, posts.length)) return;
    // At once, not with the stylesheet's smooth scroll: the reader should
    // land where they were, not watch the list fly past.
    window.scrollTo({ top: pendingScroll, left: 0, behavior: 'instant' });
    setPendingScroll(null);
  }, [pendingScroll, loading, shown.length, visible, posts.length]);

  // Remember the count and the scroll on this entry, so Back finds them. Not
  // while a restore is pending: the browser's own scroll on arrival would
  // overwrite what is about to be put back.
  const shownRef = useRef(shown.length);
  shownRef.current = shown.length;
  const pendingRef = useRef(pendingScroll);
  pendingRef.current = pendingScroll;
  const remember = useCallback(() => {
    if (pendingRef.current !== null) return;
    writeListMemory({ count: shownRef.current, scrollY: window.scrollY });
  }, []);
  useEffect(() => {
    if (!mounted) return undefined;
    let timer;
    const onScroll = () => { clearTimeout(timer); timer = setTimeout(remember, 120); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(timer); window.removeEventListener('scroll', onScroll); };
  }, [mounted, remember]);
  useEffect(() => { if (mounted && !loading) remember(); }, [mounted, loading, shown.length, remember]);

  const revealMore = useCallback(() => {
    revealedRef.current = true;
    setVisible((v) => v + PAGE_SIZE);
  }, []);

  // Say what a reveal added, once, politely.
  useEffect(() => {
    if (!revealedRef.current) return;
    revealedRef.current = false;
    setAnnouncement(`Showing ${shown.length} of ${count} Market Notes`);
  }, [shown.length, count]);

  // The sentinel after the last card. Re-armed after every reveal, so if it
  // is still within a screen the next ten follow. Never in the prerender,
  // whose index carries the first ten only. Without IntersectionObserver,
  // every note is shown.
  useEffect(() => {
    if (!mounted || !canReveal || pendingScroll !== null) return undefined;
    if (window.__pjPrerendering) return undefined;
    if (!('IntersectionObserver' in window)) { setVisible(posts.length); return undefined; }
    const el = sentinelRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); revealMore(); }
    }, { rootMargin: REVEAL_MARGIN });
    io.observe(el);
    return () => io.disconnect();
  }, [mounted, canReveal, pendingScroll, shown.length, posts.length, revealMore]);

  const selectCategory = (slug) => {
    setSearchParams(slug ? { category: slug } : {}, { replace: false });
  };

  // Only show a filter for a category that actually has notes.
  const availableCategories = CATEGORIES.filter((c) => (
    partial
      ? shipped.categories.includes(c.slug)
      : allPosts.some((post) => hasCategory(post, c.slug))
  ));

  // What the prerender carries for the next reader: the first ten of the
  // whole list, its length, and the categories on offer.
  const categoryKey = availableCategories.map((c) => c.slug).join(',');
  useEffect(() => {
    if (partial || allPosts.length === 0) return;
    record('index', {
      posts: allPosts.slice(0, PAGE_SIZE),
      total: allPosts.length,
      categories: categoryKey ? categoryKey.split(',') : [],
    });
  }, [partial, allPosts, categoryKey]);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();

    // Don't submit if honeypot is filled (bot detected)
    if (honeypot) return;

    if (!email || !email.includes('@')) {
      setSubmitStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ type: '', message: '' });

    try {
      const response = await fetch(NEWSLETTER_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, honeypot }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitStatus({ type: 'success', message: 'Thank you for subscribing!' });
        setEmail('');
      } else {
        setSubmitStatus({ type: 'error', message: 'Subscription failed. Please try again.' }); // never the CRM's raw error field (WO-4.63)
      }
    } catch (error) {
      setSubmitStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <meta name="keywords" content="market notes, private jets, aircraft market, aviation insights, industry trends" />
      </Helmet>

      {/* No hero: the page opens on the chips and the newest note (WO-4.59).
          The wrapper's top margin clears the fixed header, as the hero's did. */}
      <div className="mt-16">

      {/* Category Filter. Hidden until at least one note carries a category. */}
      {availableCategories.length > 0 && (
      <section className="bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto container-padding">
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => selectCategory(null)}
              aria-pressed={!activeSlug}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !activeSlug
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-primary-50 hover:text-primary-600'
              }`}
            >
              All
            </button>
            {availableCategories.map((category) => (
              <button
                key={category.slug}
                onClick={() => selectCategory(category.slug)}
                aria-pressed={activeSlug === category.slug}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeSlug === category.slug
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Articles Grid */}
      <section className="pt-8 pb-16 sm:pb-20 lg:pb-24 bg-white">
        <div className="max-w-7xl mx-auto container-padding">
          <div className="flex justify-between items-center mb-6">
            {/* The page's one h1, now that the hero and its h1 are gone. */}
            <h1 className="text-2xl font-bold">
              {activeCategory ? activeCategory.label : 'Latest Market Notes'}
            </h1>
            <span className="text-gray-600">
              {count} {count === 1 ? 'note' : 'notes'}
            </span>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              <p className="mt-4 text-gray-600">Loading...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No notes here yet</h2>
              <p className="text-gray-600 mb-6">Nothing published in this category so far.</p>
              <Button variant="primary" onClick={() => selectCategory(null)}>
                View All Market Notes
              </Button>
            </div>
          ) : (
            <>
            {/* One list, in reading order (WO-4.64). */}
            <ul role="list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {shown.map((post, index) => (
                <li key={post.id}>
                {/* The whole card is one real link: hover, middle-click,
                    long-press and a crawler all get /blog/<slug>. Nothing
                    inside it takes focus, so it is one focus stop. WO-4.59.
                    Tabbing into the last card shown reveals the next ten, so
                    the keyboard reaches every note before the footer; a click
                    keeps the count and scroll for Back. WO-4.64. */}
                <Link
                  to={`/blog/${post.slug}`}
                  data-note-card
                  onClick={remember}
                  onFocus={canReveal && index === shown.length - 1 ? revealMore : undefined}
                  className="group block h-full rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
                >
                  <Card className="h-full overflow-hidden">
                    {/* The 1200x630 crop when the note has one, else the
                        note's own picture; the box holds the crop's ratio
                        either way, so nothing moves when it arrives. */}
                    {noteThumbnail(post) && (
                      <div className="aspect-[400/210] bg-gray-200 rounded-lg mb-4 overflow-hidden">
                        <img
                          src={noteThumbnail(post)}
                          alt=""
                          width="400"
                          height="210"
                          loading={index < EAGER_THUMBNAILS ? 'eager' : 'lazy'}
                          decoding="async"
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                    )}

                    <div className="space-y-3">
                      {/* Category & Read Time */}
                      <div className="flex items-center space-x-2">
                        {categoryFor(post) && (
                          <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2 py-1 rounded">
                            {categoryFor(post).label}
                          </span>
                        )}
                        {post.readTimeMinutes && (
                          <span className="text-sm text-gray-500">{post.readTimeMinutes} min read</span>
                        )}
                      </div>

                      <h2 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600">
                        {post.title}
                      </h2>

                      <p className="text-gray-600 text-sm line-clamp-3">
                        {post.excerpt}
                      </p>

                      {/* Author & Date */}
                      <div className="flex items-center justify-between text-sm text-gray-500 pt-2 border-t">
                        <span>By {post.author.name}</span>
                        <span>{formatNoteDate(post.publishedAt)}</span>
                      </div>
                    </div>
                  </Card>
                </Link>
                </li>
              ))}
            </ul>

            {/* The sentinel: within a screen of it, the next ten appear. Gone
                at the true end, so the newsletter and the footer follow the
                last card with nothing in between. */}
            {hasMore && <div ref={sentinelRef} data-reveal-sentinel aria-hidden="true" className="h-px" />}
            </>
          )}

          {/* Announces each reveal; always in the page, so the first one is
              heard. */}
          <p className="sr-only" role="status" aria-live="polite" data-reveal-status>{announcement}</p>
        </div>
      </section>
      </div>

      {/* Newsletter Signup */}
      <section className="section-padding bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto container-padding text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Newsletter</h2>
            <p className="text-primary-100 mb-8">
              Subscribe to our newsletter for the latest aviation insights, market updates,
              and exclusive industry analysis delivered to your inbox.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto">
              {/* Honeypot field - hidden from users, bots will fill it */}
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ position: 'absolute', left: '-9999px' }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-primary-300 focus:outline-none disabled:opacity-50"
                  required
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  className="px-6"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                </Button>
              </div>
              {submitStatus.message && (
                <p className={`text-sm mt-3 ${submitStatus.type === 'success' ? 'text-green-300' : 'text-red-300'}`}>
                  {submitStatus.message}
                </p>
              )}
            </form>
            <p className="text-xs text-primary-200 mt-4">
              No spam, unsubscribe at any time.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default BlogList;
