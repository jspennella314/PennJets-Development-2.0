import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { blogApi } from '../../../services/blogApi';

// Joseph's sentence (WO-4.76 B, 2026-12-18), used exactly: the Buy and Sell
// pages are gone and their visitors land here.
const BUY_SELL_LINE = 'Buying or selling an aircraft? Penn Jets works with you from the first search or valuation through closing.';
// The home page's Buy and Sell tile sentences, moved here word for word
// (Joseph, WO-4.76 B, 2026-12-18). Penny's fact sheet lines 8 and 9 quote them.
const BUY_LINE = "Tell us the mission and the budget, and we'll find the aircraft that fits both.";
const SELL_LINE = 'We price your aircraft against the current market and run the sale through closing.';
// Management (Joseph, WO-4.80, approved as drafted 2026-12-18). Penn Jets is a
// broker and consultant: it does not manage or operate aircraft.
const MANAGEMENT_LINE = 'Choosing a management company or operator for your aircraft: we compare the proposals and negotiate the agreement with you. The aircraft is managed and operated by a certificated operator, not by Penn Jets.';

// The three sections the menu jumps to (/consulting#buy, #sell, #management),
// each a heading and its line (WO-4.80). Buy and Sell keep their lines word
// for word. html's scroll-padding-top (index.css) clears the fixed header on
// a jump from the menu, a fresh load or the same page.
const SECTIONS = [
  { id: 'buy', title: 'Buy', line: BUY_LINE },
  { id: 'sell', title: 'Sell', line: SELL_LINE },
  { id: 'management', title: 'Management', line: MANAGEMENT_LINE },
];

const inputClass =
  'mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900';

const Consulting = () => {
  const [searchParams] = useSearchParams();
  // A Market Note can link here with ?note=<slug>; the slug is sent as
  // blogPostSlug so the CRM attributes the lead to that note.
  const noteSlug = searchParams.get('note') || undefined;
  // A listing card or an old /buy?model=... link names the aircraft: it starts
  // the request, in /charter's words, as the Buy form did (WO-4.76 B).
  const prefilledModel = searchParams.get('model') || '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [need, setNeed] = useState('');
  // Filled after mount, not as the starting state: this page is prerendered
  // with an empty box, and hydration keeps the server's empty textarea.
  useEffect(() => {
    if (prefilledModel) setNeed((n) => n || `Aircraft of interest: ${prefilledModel}`);
  }, [prefilledModel]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);
    const message = ['Consulting enquiry', need].join('\n');
    try {
      await blogApi.submitLead({ name, email, phone, service: 'consulting', message, blogPostSlug: noteSlug });
      setStatus('success');
      setName(''); setEmail(''); setPhone(''); setNeed('');
    } catch (err) {
      console.error('Consulting inquiry submission failed:', err);
      setStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white pt-36 pb-16 sm:pt-40">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Aviation Consulting</h1>
          <p className="mt-3 text-lg font-medium text-gray-900">{BUY_SELL_LINE}</p>
          <p className="mt-3 text-gray-600">
            Ownership analysis, fleet planning and pre-purchase strategy, for
            individuals, corporations, and family offices. Tell us what you
            need help with.
          </p>
        </header>

        <div className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SECTIONS.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className="rounded-2xl border p-6"
            >
              <h2 id={`${s.id}-title`} className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-gray-700">{s.line}</p>
            </section>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <form onSubmit={handleSubmit} className="rounded-2xl border p-6 shadow-sm lg:col-span-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-base font-medium">Name *</span>
                <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} />
              </label>
              <label className="block">
                <span className="text-base font-medium">Email *</span>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputClass} />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-base font-medium">Phone</span>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={inputClass} />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-base font-medium">What do you need help with? *</span>
                <textarea
                  required
                  rows={6}
                  value={need}
                  onChange={(e) => setNeed(e.target.value)}
                  placeholder="The more detail the better: the aircraft or category, the decision in front of you, and your timeline."
                  className={inputClass}
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-base text-gray-500">By submitting, you agree to be contacted by Penn Jets about this request.</p>
              {/* No gate on Send: name, email and the need carry `required`,
                  so an empty one gets the browser's message at the field
                  instead of a grey button that says nothing (WO-4.47 row 2).
                  WO-4.50. */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-2xl bg-gray-900 px-5 py-3 text-sm font-medium text-white enabled:hover:bg-black disabled:opacity-40"
              >
                {isSubmitting ? 'Sending...' : 'Send Request'}
              </button>
            </div>

            {status === 'success' && (
              <p className="mt-3 text-sm text-green-700" role="status">
                Thanks. Your request is in. We&apos;ll be in touch.
              </p>
            )}
            {status === 'error' && (
              <p className="mt-3 text-sm text-red-700" role="alert">
                Sorry, that didn&apos;t go through. Please try again or call (201) 241-2749.
              </p>
            )}
          </form>

          <aside className="rounded-2xl border p-6 shadow-sm">
            <h2 className="text-base font-semibold">What we advise on</h2>
            <ul className="mt-4 space-y-2 text-base text-gray-700">
              {/* Joseph's three (WO-4.53, approved 2026-10-28). The four
                  bullets before folded in: selection and mission fit into
                  fleet planning, cost and structure into ownership analysis,
                  the second opinion into pre-purchase strategy. Valuation
                  moved here from the Services page. */}
              <li>Ownership analysis: what the aircraft is worth, what it costs to own, and whether sole or fractional fits</li>
              <li>Fleet planning: which aircraft fit the mission, now and as it changes</li>
              <li>Pre-purchase strategy: what to check, what to offer, and a second opinion on a deal already in front of you</li>
            </ul>
            <p className="mt-4 text-xs text-gray-500">
              We work alongside your own tax and legal advisors rather than in place of them.
            </p>
            <Link to="/contact" className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium underline">Prefer to talk? Contact us</Link>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Consulting;
