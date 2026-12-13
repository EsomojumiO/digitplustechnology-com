/**
 * data/testimonials.ts — real testimonials.
 *
 * THE RULE: never publish words a person didn't write or approve.
 *
 * - `source: "google-review"` — already published publicly by its author on
 *   Google. Quotable verbatim, no approval needed. Quote EXACTLY; the only
 *   permitted edit is truncation with "…".
 * - `source: "direct"` — a draft WE wrote for approval. It is not a
 *   testimonial until the named person approves it in writing. `approved: false`
 *   until that reply exists, and the consent record (screenshot/email) is kept.
 *
 * `approved` is enforced by construction, not convention: the exports below are
 * pre-filtered and the raw array is module-private, so an unapproved quote has
 * no code path to a page. Forgetting to filter at a call site can't publish one.
 *
 * And `approved: true` cannot be set alone — the type requires `approvedBy` and
 * `approvedDate` alongside it, so the consent record travels with the quote and
 * the BUILD FAILS if someone flips the flag without one. See isPublishable().
 */
import type { ApprovedTestimonial, TestimonialContent } from "./types";

/**
 * The five Google reviews share one consent basis: the author published the
 * words publicly themselves on the verified profile, so no further permission
 * is needed. Captured and verified from that profile on this date (commit
 * 47ecd3c; profile URL verified in PLACEHOLDERS.md). This is the capture date,
 * NOT the date each author originally posted — Google does not expose that.
 */
const GOOGLE_REVIEW_CONSENT = {
  approvedBy:
    "Author — self-published on the public Google profile (siteConfig.googleReviewsUrl)",
  approvedDate: "2026-07-17",
} as const;

const all: TestimonialContent[] = [
  /* ---- Google reviews — public, verbatim, approved by publication ----------
     These read as retail/hardware-store reviews. They support the hardware-supply
     line honestly; they do NOT speak to managed-services enterprise positioning,
     which is why they render as a supporting strip and not as the main cards.
     Reviewer names are not shown or stored here: each is attributed only as
     "Google review". */
  {
    quote: "Great store for high-end computing systems",
    name: "Google review",
    source: "google-review",
    approved: true,
    ...GOOGLE_REVIEW_CONSENT,
  },
  {
    quote: "Excellent customer service and they deliver up to their reputation",
    name: "Google review",
    source: "google-review",
    approved: true,
    ...GOOGLE_REVIEW_CONSENT,
  },
  {
    quote:
      "Very good at sourcing components and building your computer very quickly",
    name: "Google review",
    source: "google-review",
    approved: true,
    ...GOOGLE_REVIEW_CONSENT,
  },
  {
    quote:
      "I liked these people and I haven't had to return anything bought. They're good at what they do.",
    name: "Google review",
    source: "google-review",
    approved: true,
    ...GOOGLE_REVIEW_CONSENT,
  },
  {
    quote: "Good service delivery and quality products",
    name: "Google review",
    source: "google-review",
    approved: true,
    ...GOOGLE_REVIEW_CONSENT,
  },

  /* ---- Direct testimonials ------------------------------------------------
     None yet. Add one only with the named person's written approval, and
     publish what came back, not a draft we wrote. */
];

/**
 * THE PUBLISH GATE.
 *
 * `approved: true` on its own is not enough to ship a quote: it must also
 * carry WHO cleared it and WHEN. The type already makes that a compile-time
 * requirement (ApprovedTestimonial), so this runtime check is the second belt
 * — it catches a malformed record arriving from outside the type system, which
 * is exactly what happens the day these move to a CMS. A quote that fails the
 * check is dropped silently rather than published; there is no path where
 * missing consent still renders.
 */
function isPublishable(t: TestimonialContent): t is ApprovedTestimonial {
  if (!t.approved) return false;
  if (typeof t.approvedBy !== "string" || t.approvedBy.trim() === "")
    return false;
  if (typeof t.approvedDate !== "string") return false;
  // Real calendar date in YYYY-MM-DD — not just something shaped like one.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t.approvedDate)) return false;
  const parsed = new Date(`${t.approvedDate}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === t.approvedDate
  );
}

/** Everything cleared to publish. The only export of the full set. */
export const testimonials: ApprovedTestimonial[] = all.filter(isPublishable);

/** Public Google reviews — the supporting ★★★★★ strip. */
export const googleReviews: ApprovedTestimonial[] = testimonials.filter(
  (t) => t.source === "google-review",
);

/** Approved direct testimonials — the main cards. EMPTY until approvals land. */
export const directTestimonials: ApprovedTestimonial[] = testimonials.filter(
  (t) => t.source === "direct",
);

/** Drafts still awaiting approval. For reporting only — never rendered. */
export const pendingApprovalCount = all.filter(
  (t) => t.source === "direct" && !t.approved,
).length;

export default testimonials;
