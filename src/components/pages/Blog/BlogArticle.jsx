import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import Card from '../../common/Card/Card';
import Button from '../../common/Button/Button';
import NewsletterSignup from '../../common/NewsletterSignup/NewsletterSignup';
import NoteBody from './NoteBody';
import { imageCreditContent } from './imageCredit';
import { blogApi } from '../../../services/blogApi';
import { prerendered, record } from '../../../services/pageData';
import { packNote, sameNote, unpackNote } from './shippedNote';
import { articleMeta, safeImage } from '../../../seo/siteMeta';
import { categoryFor, formatNoteDate, noteThumbnail, relatedNotes } from '../../../utils/marketNotes';

const BlogArticle = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  // A prerendered note carries its own data (WO-4.60). On a hydrated page
  // the first render is that note, with no spinner: the HTML already on the
  // page. A slug with nothing shipped (a brand-new note, or a note reached by
  // a link inside the app) starts empty and fetches, spinner and all.
  const [shipped] = useState(() => {
    const note = unpackNote(prerendered('article'));
    return note && note.slug === slug ? { note, related: prerendered('related') || [] } : null;
  });
  const [article, setArticle] = useState(() => shipped?.note || null);
  const [allNotes, setAllNotes] = useState(() => shipped?.related || []);
  const [loading, setLoading] = useState(() => !shipped);
  const [error, setError] = useState(null);

  // Contact form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  // The slug this component is showing now, so an answer for a note the
  // reader has already left is dropped.
  const slugRef = useRef(slug);
  slugRef.current = slug;

  useEffect(() => {
    // The note is already on the page: refresh it behind the reader's back.
    // Otherwise load it, as before.
    if (article && article.slug === slug) refreshArticle();
    else loadArticle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Related notes come from the same list as the index: the build's own list
  // first, then the CRM's when it is the same or newer (WO-4.48). A failure
  // here must not affect the article, so the list simply stays empty and
  // the section does not render.
  useEffect(() => {
    let cancelled = false;
    // An empty answer never replaces related notes already on the page.
    const take = (posts) => { if (!cancelled && ((posts || []).length > 0 || !shipped)) setAllNotes(posts || []); };
    blogApi
      .getAllPosts(undefined, undefined, { onBuildList: take })
      .then(take)
      .catch(() => {});
    return () => { cancelled = true; };
  }, [shipped]);

  // View beacon: fire once per article view, after the article has rendered.
  // Guards: the loaded article must match the current slug (so a slug change does
  // not fire against the previous article), and the same slug never fires twice
  // for this mounted component (React StrictMode double-runs effects in dev).
  const viewedSlugRef = useRef(null);
  useEffect(() => {
    if (!article || article.slug !== slug) return;
    if (viewedSlugRef.current === slug) return;
    viewedSlugRef.current = slug;
    blogApi.recordView(slug);
  }, [article, slug]);

  // What the prerender carries for the next reader: this note and the three
  // related notes under it.
  const relatedSlugs = article ? relatedNotes(allNotes, article, 3).map((n) => n.slug).join('|') : '';
  useEffect(() => {
    if (!article || article.slug !== slug) return;
    record('article', packNote(article));
    record('related', relatedNotes(allNotes, article, 3));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article, slug, relatedSlugs]);

  // One fetch after a hydrated render. A former slug still follows its
  // redirectTo. A changed note replaces what is shown in one render, with no
  // spinner in between; an unchanged one changes nothing. A failure leaves
  // the page as it is: the note reads with the CRM down.
  const refreshArticle = async () => {
    try {
      const data = await blogApi.getPost(slug, { quiet: true });
      if (slugRef.current !== slug) return;
      if (data && data.redirectTo && data.redirectTo !== `/blog/${slug}`) {
        navigate(data.redirectTo + location.search + location.hash, { replace: true });
        return;
      }
      setArticle((current) => (current && sameNote(current, data) ? current : data));
    } catch (err) {
      console.warn('[blog] Could not refresh this note; showing the copy that shipped with the page.');
    }
  };

  const loadArticle = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await blogApi.getPost(slug);
      // A former slug: the CRM answers with the note and redirectTo (T1's
      // WO-1.37). Go there in place of this address, keeping the query
      // string, so a caption's utm_* still reach the beacon on the note.
      // Before the next build writes the stub. WO-4.54.
      if (data && data.redirectTo && data.redirectTo !== `/blog/${slug}`) {
        navigate(data.redirectTo + location.search + location.hash, { replace: true });
        return;
      }
      setArticle(data);
    } catch (err) {
      console.error('Error loading article:', err);
      setError('Article not found');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      await blogApi.submitContactForm(article.author.id, formData, slug, article.author.email);
      setSubmitStatus('success');
      setFormData({ name: '', email: '', phone: '', company: '', message: '' });
    } catch (error) {
      console.error('Form submission error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-32">
        <div className="max-w-4xl mx-auto container-padding text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-white pt-32">
        <div className="max-w-4xl mx-auto container-padding text-center py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Note Not Found</h1>
          <p className="text-gray-600 mb-6">
            That Market Note doesn&apos;t exist or has been removed.
          </p>
          <Button variant="primary" onClick={() => navigate('/blog')}>
            Back to Market Notes
          </Button>
        </div>
      </div>
    );
  }

  const seo = articleMeta(article);
  const category = categoryFor(article);
  const related = relatedNotes(allNotes, article, 3);
  // "Send Joseph a message" when a person wrote the note; "send us a message"
  // when it carries the house byline, which has no first name. WO-4.24.
  const authorFirstName = article.author?.isPerson
    ? article.author.name.split(' ')[0]
    : 'us';
  const heroImage = safeImage(article.featuredImage);
  const imageCredit = imageCreditContent(article.imageAttribution);

  return (
    <>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        {article.tags?.length > 0 && (
          <meta name="keywords" content={article.tags.join(', ')} />
        )}
        <meta name="author" content={article.author.name} />
        <link rel="canonical" href={seo.url} />

        {/* Open Graph / Twitter */}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:url" content={seo.url} />
        <meta property="og:image" content={seo.image} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seo.title} />
        <meta name="twitter:description" content={seo.description} />
        <meta name="twitter:image" content={seo.image} />
        <meta property="article:published_time" content={article.publishedAt} />
        <meta property="article:author" content={article.author.name} />

        {/* Schema.org Article */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": article.title,
            "description": seo.description,
            "image": seo.image,
            "mainEntityOfPage": seo.url,
            "datePublished": article.publishedAt,
            // A note published under the house byline is an Organization
            // here, not a Person with an empty job title. WO-4.24.
            "author": article.author.isPerson
              ? {
                  "@type": "Person",
                  "name": article.author.name,
                  "jobTitle": article.author.title
                }
              : {
                  "@type": "Organization",
                  "name": article.author.name
                },
            "publisher": {
              "@type": "Organization",
              "name": "Penn Jets",
              "logo": {
                "@type": "ImageObject",
                "url": "https://www.pennjets.com/images/pennjets-logo-192.png"
              }
            }
          })}
        </script>
      </Helmet>

      <div className="bg-white min-h-screen">
        {/* The header's 64 px (80 from lg) plus room, so "Back to Market
            Notes" is whole on first paint (WO-4.47 row 5). WO-4.49. */}
        <article className="pt-20 pb-4 sm:pt-24 lg:pt-28">
          {/* Headline block */}
          <header className="max-w-3xl mx-auto container-padding">
            <div className="mb-6">
              <button
                onClick={() => navigate('/blog')}
                className="text-sm font-medium text-primary-700 hover:text-primary-800"
              >
                ← Back to Market Notes
              </button>
            </div>

            {/* Category label and date, above the headline. A note with no
                category shows no label. */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {category && (
                <>
                  <button
                    onClick={() => navigate(`/blog?category=${category.slug}`)}
                    className="font-semibold uppercase tracking-wide text-primary-700 hover:text-primary-800"
                  >
                    {category.label}
                  </button>
                  <span className="text-gray-300" aria-hidden="true">·</span>
                </>
              )}
              <time dateTime={article.publishedAt} className="text-gray-500">
                {formatNoteDate(article.publishedAt)}
              </time>
              {article.readTimeMinutes && (
                <>
                  <span className="text-gray-300" aria-hidden="true">·</span>
                  <span className="text-gray-500">{article.readTimeMinutes} min read</span>
                </>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              {article.title}
            </h1>

            {/* Byline */}
            <div className="mt-8 flex items-center gap-4 border-t border-gray-200 pt-6">
              {article.author.avatar ? (
                <img
                  src={article.author.avatar}
                  alt=""
                  width={96}
                  height={96}
                  loading="lazy"
                  className="h-12 w-12 flex-shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                  {article.author.name?.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-medium text-gray-900">{article.author.name}</p>
                {article.author.title && (
                  <p className="text-sm text-gray-500">{article.author.title}</p>
                )}
              </div>
            </div>
          </header>

          {/* Hero image, fixed crop */}
          {heroImage && (
            <div className="mt-10 max-w-4xl mx-auto container-padding">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100">
                {/* A note's image is set in the CRM and may point at a file this
                    repo no longer ships; degrade to the empty panel, never to a
                    broken-image icon. */}
                <img
                  src={heroImage}
                  alt=""
                  width={1600}
                  height={900}
                  className="h-full w-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
              {/* One muted line under the image, or no element at all. */}
              {imageCredit && (
                <p className="image-credit mt-2 text-xs text-gray-500">
                  {imageCredit}
                </p>
              )}
            </div>
          )}

          {/* Body: lede, paragraphs, optional pull quote and sourced statistic */}
          <div className="mt-10 max-w-3xl mx-auto container-padding">
            {/* contentHtml is the marked-up body. For most notes it is identical
                to content, but where a note was stored as plain text, content has
                no tags at all and would render as one unbroken blob. */}
            <NoteBody html={article.contentHtml || article.content} />

            {article.tags && article.tags.length > 0 && (
              <div className="mt-12 border-t border-gray-200 pt-6">
                <div className="flex flex-wrap gap-2">
                  {article.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>

        {/* 1. Talk to a Broker */}
        <section id="talk-to-a-broker" className="mt-16 bg-gray-50 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto container-padding">
            <div className="mx-auto mb-8 max-w-3xl">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Talk to a Broker
              </h2>
              <p className="mt-2 text-gray-600">
                Questions about this note, or about an aircraft? Send {authorFirstName} a
                message.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <Card>
                <div className="flex items-start gap-4 mb-4">
                  {article.author.avatar && (
                    <img
                      src={article.author.avatar}
                      alt=""
                      width={96}
                      height={96}
                      loading="lazy"
                      className="h-16 w-16 flex-shrink-0 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{article.author.name}</h3>
                    {article.author.title && (
                      <p className="font-medium text-primary-700">{article.author.title}</p>
                    )}
                  </div>
                </div>
                {article.author.bio && <p className="mb-4 text-gray-700">{article.author.bio}</p>}
                <div className="flex flex-col gap-2 text-sm">
                  <a href={`mailto:${article.author.email}`} className="font-medium text-primary-700 hover:text-primary-800">
                    {article.author.email}
                  </a>
                  <a href="tel:+12012412749" className="font-medium text-primary-700 hover:text-primary-800">
                    (201) 241-2749
                  </a>
                </div>
              </Card>

              <Card>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="note-name" className="mb-1 block text-base font-medium text-gray-700">Name *</label>
                    <input
                      id="note-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="note-email" className="mb-1 block text-base font-medium text-gray-700">Email *</label>
                    <input
                      id="note-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="note-phone" className="mb-1 block text-base font-medium text-gray-700">Phone</label>
                    <input
                      id="note-phone"
                      type="tel"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="note-message" className="mb-1 block text-base font-medium text-gray-700">Message *</label>
                    <textarea
                      id="note-message"
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      placeholder="Your question or message..."
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <Button type="submit" variant="primary" size="md" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>

                  {submitStatus === 'success' && (
                    <p className="text-sm text-green-700" role="status">
                      Thank you. {article.author.name} will be in touch.
                    </p>
                  )}
                  {submitStatus === 'error' && (
                    <p className="text-sm text-red-700" role="alert">
                      Sorry, that didn&apos;t go through. Please try again or email {article.author.email}.
                    </p>
                  )}
                </form>
              </Card>
            </div>
          </div>
        </section>

        {/* 2. Newsletter */}
        <NewsletterSignup compact />

        {/* 3. Three related Market Notes */}
        {related.length > 0 && (
          <section className="py-12 sm:py-16">
            <div className="max-w-6xl mx-auto container-padding">
              <h2 className="mb-8 text-2xl font-bold tracking-tight text-gray-900">
                More Market Notes
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((note) => (
                  // One real link per card, as on the index: the whole card,
                  // one focus stop. Was a button and a clickable h3. WO-4.59.
                  <Link
                    key={note.slug}
                    to={`/blog/${note.slug}`}
                    data-note-card
                    className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2"
                  >
                    <div className="aspect-[400/210] w-full overflow-hidden bg-gray-100">
                      {noteThumbnail(note) && (
                        <img
                          src={noteThumbnail(note)}
                          alt=""
                          width="400"
                          height="210"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      {categoryFor(note) && (
                        <div className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                          {categoryFor(note).label}
                        </div>
                      )}
                      <h3 className="mt-2 text-lg font-semibold leading-snug text-gray-900 group-hover:text-primary-700">
                        {note.title}
                      </h3>
                      <time dateTime={note.publishedAt} className="mt-2 text-sm text-gray-500">
                        {formatNoteDate(note.publishedAt)}
                      </time>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default BlogArticle;
