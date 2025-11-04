import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// We need to mock withToken to test the client in isolation
vi.mock('~/background/auth', () => ({
  withToken: vi.fn((fn) => fn('mock_token')),
}));

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

// Since gmailClient is not a class, we import its functions and test them.
// Note: Vitest hoists vi.mock, so we import after the mock setup.
import * as gmailClient from '~/background/gmailClient';

describe('gmailClient', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should retry on 429 status', async () => {
    mockFetch
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ threads: [] }), { status: 200 }));

    const promise = gmailClient.listThreads();

    // Advance timers to allow the retry to happen
    await vi.advanceTimersByTimeAsync(1500);
    await promise;

    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('should not retry on 404 status', async () => {
    mockFetch.mockResolvedValueOnce(new Response(null, { status: 404 }));

    await expect(gmailClient.listThreads()).rejects.toThrow();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
