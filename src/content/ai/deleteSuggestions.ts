import { TriagedThread } from '~/background/types';

// Heuristics for identifying deletable emails.

const NOREPLY_SENDER = /(noreply|no-reply|do-not-reply)@/i;
const SECURITY_KEYWORDS = /\b(security alert|verification code|one-time password)\b/i;
const SHIPPING_KEYWORDS = /\b(delivered|shipped|out for delivery|order update)\b/i;

interface DeletionCandidate {
  thread: TriagedThread;
  reason: string;
}

export function identifyDeletionCandidates(
  threads: TriagedThread[],
): DeletionCandidate[] {
  const candidates: DeletionCandidate[] = [];

  for (const thread of threads) {
    const ageDays = (Date.now() - thread.date) / (1000 * 60 * 60 * 24);
    const hasReplies = thread.participants.length > 1;
    const isStarred = thread.labels.includes('STARRED');

    if (hasReplies || isStarred) {
      continue; // Never suggest deleting replied-to or starred threads.
    }

    // Rule: Promotions older than 30 days
    if (thread.labels.includes('CATEGORY_PROMOTIONS') && ageDays > 30) {
      candidates.push({ thread, reason: `Promo from ${thread.participants[0]} (${Math.floor(ageDays)} days old).` });
      continue;
    }

    // Rule: Shipping notifications older than 14 days
    if (SHIPPING_KEYWORDS.test(thread.subject) && ageDays > 14) {
        candidates.push({ thread, reason: `Order update: likely delivered.` });
        continue;
    }

    // Rule: Automated notifications older than 60 days
    if (NOREPLY_SENDER.test(thread.participants[0]) && ageDays > 60) {
      candidates.push({ thread, reason: `Auto-notification from ${thread.participants[0]}, no replies in 60d.` });
      continue;
    }

    // Rule: One-time codes older than 7 days
    if (SECURITY_KEYWORDS.test(thread.subject) && ageDays > 7) {
        candidates.push({ thread, reason: `One-time code, likely expired.` });
        continue;
    }
  }

  return candidates;
}
