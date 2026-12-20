---
wo: WO-4.79
terminal: T4
branch: site/wo-4.79-privacy-push (from site main 8a386c9)
model: claude-opus-5-5
date: 2026-12-19
status: built and pushed; merges with the CRM's WO-3.95 on Joseph's word; LAST_UPDATED waits for the lead's date
---

# WO-4.79 report: what the phone notification carries

## The change

In "Who else sees it", both sentences of the Pushover item are replaced with Joseph's final wording
(2026-12-18, the order's last section), exactly as written:

> Pushover, which sends the broker's phone a notification when a new lead arrives or when a lead replies by text. The notification carries your name and a short summary of your request, such as the route and date of a charter trip.

This branch changes one string in `src/content/privacyPolicy.js`, adds a dated line to its history
comment, and updates the policy test (`privacyLeadAds.test.js`). That test now holds the new
wording exactly and checks that "carries your name and email address" is gone. Nothing else is
in this branch.

## The rendered section, before and after

Before (site `main` `8a386c9`), the Pushover item read:
"Pushover, which sends the broker's phone a notification when a new lead arrives. The notification carries your name and email address."

After, read from the prerendered `dist/privacy-policy.html` of this branch:

```
Who else sees it
We do not sell your information, and we do not share it with data brokers or analytics companies. The one advertising company involved in this site is Google, listed below.
The companies that run our infrastructure and measure our advertising process it on our behalf:
- •Google, which measures our Google Ads for us: which visits came from an ad, and whether a charter quote request or a call followed. It receives the page address, your IP address and the identifiers described under Cookies, never what you type into a form.
- •Vercel, which hosts the CRM, serves it and stores the Market Note pictures.
- •Neon, which holds the database.
- •Upstash, which holds the short-lived rate limiting counters.
- •Resend, which delivers our email.
- •Pushover, which sends the broker's phone a notification when a new lead arrives or when a lead replies by text. The notification carries your name and a short summary of your request, such as the route and date of a charter trip.
- •Make, which carries a Facebook or Instagram form to our CRM.
- •The social platforms we publish posts to, for the posts themselves.
We may also disclose information where the law requires it.
```

All the other lines of the section are the same before and after.

## Other lines that describe the notification (order item 2)

Only one other line touches it. I changed nothing there:

- "What we collect" → the site's forms (`privacyPolicy.js:87`): "Sending one
  creates a lead in our CRM and notifies a broker, who will reply to you." It
  says a broker is notified, not what the notification carries, so it doesn't
  conflict with the new wording.
- The short version at the top of the policy says nothing about the notification.

**Seen in passing, for the lead (not touched; it is not this order's):** the
same line 87 still lists forms for "buying, selling". Those pages came off in
WO-4.76 part B, and buying and selling now go through the Consulting form.
Correcting it would need Joseph's wording.

## `LAST_UPDATED`

It is unchanged at '18 December 2026' (WO-4.76 C's merge date). Per item 3, it takes
the merge date that the lead gives on the day WO-3.95 goes live. That is one line, and I will
set it when the date is written.

## Checks

`npx eslint src` exit 0; `npx vitest run`: 38 files, 492 passed; `npm run build`
exit 0, 44 of 44 routes. The prerendered `/privacy-policy` holds the new
sentence. Nothing is served for this order: 4177 still serves WO-4.78's build.
