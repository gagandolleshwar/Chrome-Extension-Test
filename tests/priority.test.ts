import { describe, it, expect } from 'vitest';
import { calculatePriority } from '~/content/ai/priority';
import { TriagedThread } from '~/background/types';

const createMockThread = (overrides: Partial<TriagedThread>): TriagedThread => ({
  id: '1',
  historyId: '1',
  snippet: 'This is a test snippet',
  subject: 'Test Subject',
  participants: ['test@example.com'],
  date: Date.now(),
  labels: [],
  ...overrides,
});

describe('calculatePriority', () => {
  it('should score high for urgent keywords in subject', () => {
    const thread = createMockThread({ subject: 'URGENT: Action Required' });
    const { score } = calculatePriority(thread);
    expect(score).toBeGreaterThan(0.4);
  });

  it('should score higher for @-mentions in snippet', () => {
    const thread = createMockThread({ snippet: 'Hey @team, can you look at this?' });
    const { score } = calculatePriority(thread);
    expect(score).toBeGreaterThan(0.3);
  });

  it('should score higher for old, unanswered threads', () => {
    const thread = createMockThread({ date: Date.now() - 3 * 24 * 60 * 60 * 1000 }); // 3 days ago
    const { score } = calculatePriority(thread);
    expect(score).toBeGreaterThan(0.2);
  });

  it('should return correct "why" signals', () => {
    const thread = createMockThread({
      subject: 'Important Deadline',
      date: Date.now() - 3 * 24 * 60 * 60 * 1000,
    });
    const { signals } = calculatePriority(thread);
    expect(signals).toContain("Subject contains 'urgent' keywords");
    expect(signals).toContain("Unanswered for 72 hours");
  });
});
