import { TriagedThread } from '~/background/types';

const CATCHUP_PHRASES = /\b(please review|action required|deadline|can you look at|what do you think)\b/i;

export function needsCatchUp(thread: TriagedThread, catchupAgeHours: number): boolean {
  const hoursSinceLastMessage = (Date.now() - thread.date) / (1000 * 60 * 60);

  // Condition 1: Thread is older than the configured threshold and has no replies.
  // We approximate "no replies" by checking if the user is the only participant.
  // A more robust solution would check sender identities.
  const isUnanswered = thread.participants.length <= 1;
  if (isUnanswered && hoursSinceLastMessage > catchupAgeHours) {
    return true;
  }

  // Condition 2: Snippet or subject contains a directive phrase.
  if (CATCHUP_PHRASES.test(thread.snippet) || CATCHUP_PHRASES.test(thread.subject)) {
    return true;
  }

  return false;
}
