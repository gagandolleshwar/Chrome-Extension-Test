import { TriagedThread } from '~/background/types';

interface PrioritySignal {
  signal: string;
  weight: number;
}

const URGENT_KEYWORDS = /\b(urgent|asap|important|critical|action required|deadline)\b/i;

export function calculatePriority(thread: TriagedThread): { score: number; signals: string[] } {
  let score = 0;
  const signals: string[] = [];

  // Signal: Subject contains urgent keywords
  if (URGENT_KEYWORDS.test(thread.subject)) {
    score += 0.4;
    signals.push("Subject contains 'urgent' keywords");
  }

  // Signal: Direct mention (simplified)
  // A more robust implementation would check the body for the user's name/email.
  if (thread.snippet.includes('@')) {
    score += 0.3;
    signals.push("You were @-mentioned");
  }

  // Signal: Unanswered for more than 48 hours
  const hoursSinceLastMessage = (Date.now() - thread.date) / (1000 * 60 * 60);
  if (hoursSinceLastMessage > 48 && thread.participants.length === 1) { // Assuming user is the only participant means no reply
    score += 0.2;
    signals.push(`Unanswered for ${Math.round(hoursSinceLastMessage)} hours`);
  }

  // Signal: Sender importance (simplified: not a known bulk sender)
  // This would be more complex, checking against contacts, etc.
  const isBulk = thread.labels.includes('CATEGORY_PROMOTIONS') || thread.labels.includes('CATEGORY_UPDATES');
  if (!isBulk) {
    score += 0.1;
    signals.push("Sender is not a known bulk mailer");
  } else {
    signals.push("Sender appears to be a bulk mailer");
  }

  // Signal: Has attachments (placeholder logic)
  // A real implementation would require fetching the full message payload.
  if (thread.snippet.toLowerCase().includes('attachment')) {
     score += 0.1;
     signals.push("Thread may have attachments");
  }

  return {
    score: Math.min(1, Math.max(0, score)), // Clamp score between 0 and 1
    signals: signals.slice(0, 3), // Return top 3 signals
  };
}

export function why(thread: TriagedThread): string[] {
  const { signals } = calculatePriority(thread);
  return signals;
}
