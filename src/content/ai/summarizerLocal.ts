import { TriagedThread } from '~/background/types';

// Heuristics for sentence scoring
const REQUEST_VERBS = /\b(ask|need|require|confirm|review|approve|schedule|join|update|invoice|payment)\b/i;
const INTERROGATIVE_START = /^(can you|please|could you|what|who|when|where|why|how)\b/i;

function scoreSentence(sentence: string, index: number, thread: TriagedThread): number {
  let score = 0;
  if (REQUEST_VERBS.test(sentence)) score += 4;
  if (/\d/.test(sentence)) score += 3; // Contains numbers
  if (INTERROGATIVE_START.test(sentence.trim())) score += 2;
  if (index <= 1) score += 1; // Lead bias

  // Placeholder for user/sender name check
  // if (sentence.includes(userName) || sentence.includes(senderName)) score += 1;

  // Penalize marketing language if user hasn't replied
  const userHasReplied = thread.participants.length > 1; // Simple check
  if (!userHasReplied && /\b(sale|offer|newsletter|discount)\b/i.test(sentence)) {
    score -= 2;
  }

  return score;
}

function preprocessBody(text: string): string {
  // Simple preprocessing to remove quotes, signatures, etc.
  return text
    .split('\n')
    .filter(line => !line.startsWith('>')) // Remove quoted lines
    .filter(line => !line.startsWith('--')) // Remove signatures
    .filter(line => !/^\s*sent from/i.test(line)) // Remove "Sent from..."
    .join('\n')
    .trim();
}

export function generateLocalSummary(thread: TriagedThread, body: string | null): string {
  const compactSubject = thread.subject.replace(/\s+/g, ' ').trim();

  let topSentence = '';

  if (body) {
    const processedBody = preprocessBody(body);
    const sentences = processedBody.split(/[.?!]\s+/).slice(0, 8); // Take first 8 sentences

    let maxScore = -Infinity;

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i];
      if (!sentence) continue;

      const score = scoreSentence(sentence, i, thread);
      if (score > maxScore) {
        maxScore = score;
        topSentence = sentence.replace(/\s+/g, ' ').trim();
      }
    }
  }

  if (!topSentence && thread.snippet) {
    topSentence = thread.snippet.replace(/\s+/g, ' ').trim();
  }

  if (!topSentence) {
    return compactSubject;
  }

  let summary = `${compactSubject} — ${topSentence}`;
  if (summary.length > 120) {
    summary = summary.substring(0, 117) + '...';
  }

  return summary;
}
