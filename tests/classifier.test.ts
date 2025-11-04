import { describe, it, expect } from 'vitest';
import { isPromotion } from '~/content/ai/promos';
import { needsCatchUp } from '~/content/ai/catchup';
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

describe('isPromotion', () => {
  it('should identify promotions by label', () => {
    const thread = createMockThread({ labels: ['CATEGORY_PROMOTIONS'] });
    expect(isPromotion(thread)).toBe(true);
  });

  it('should identify promotions by subject keyword', () => {
    const thread = createMockThread({ subject: 'Big Sale Today!' });
    expect(isPromotion(thread)).toBe(true);
  });

  it('should return false for regular emails', () => {
    const thread = createMockThread({ subject: 'Team Meeting' });
    expect(isPromotion(thread)).toBe(false);
  });
});

describe('needsCatchUp', () => {
  it('should identify old, unanswered threads as needing catch-up', () => {
    const thread = createMockThread({ date: Date.now() - 3 * 24 * 60 * 60 * 1000 }); // 3 days ago
    expect(needsCatchUp(thread, 48)).toBe(true);
  });

  it('should identify threads with directive phrases as needing catch-up', () => {
    const thread = createMockThread({ snippet: 'Please review this document.' });
    expect(needsCatchUp(thread, 48)).toBe(true);
  });

  it('should return false for recent threads without directives', () => {
    const thread = createMockThread();
    expect(needsCatchUp(thread, 48)).toBe(false);
  });
});
