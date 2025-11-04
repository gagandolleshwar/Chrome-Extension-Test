import { TriagedThread } from '~/background/types';

// Simple heuristics to identify promotional emails.
// A real implementation would also inspect headers like 'List-Unsubscribe'.
const PROMO_KEYWORDS = /\b(sale|discount|offer|coupon|newsletter|deals|save|free shipping)\b/i;
const PROMO_LABELS = ['CATEGORY_PROMOTIONS', 'CATEGORY_SOCIAL'];

export function isPromotion(thread: TriagedThread): boolean {
  // Check if Gmail already categorized it as a promotion.
  if (thread.labels.some(label => PROMO_LABELS.includes(label))) {
    return true;
  }

  // Check for common promotional keywords in the subject.
  if (PROMO_KEYWORDS.test(thread.subject)) {
    return true;
  }

  // A more advanced check would parse the 'From' header for known promo domains
  // or check for 'List-Unsubscribe' headers, which requires fetching the full message.

  return false;
}
