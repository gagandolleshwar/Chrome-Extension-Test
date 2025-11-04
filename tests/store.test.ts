import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createStore, Store } from '~/background/storage';

vi.stubGlobal('chrome', {
  storage: {
    local: {
      get: vi.fn().mockResolvedValue({}),
      set: vi.fn().mockResolvedValue(undefined),
    },
    onChanged: {
      addListener: vi.fn(),
    },
  },
});

interface TestState {
  foo: string;
  bar: number;
}

describe('createStore', () => {
  let store: Store<TestState>;
  const defaults: TestState = { foo: 'hello', bar: 42 };

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    (chrome.storage.local.get as any).mockResolvedValue({ test_key: { foo: 'cached', bar: 100 } });
    store = createStore<TestState>(defaults, 'test_key');
    await store.ready();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with cached values', () => {
    expect(store.get()).toEqual({ foo: 'cached', bar: 100 });
  });

  it('should initialize with default values if no cache', async () => {
    (chrome.storage.local.get as any).mockResolvedValue({});
    const newStore = createStore<TestState>(defaults, 'test_key');
    await newStore.ready();
    expect(newStore.get()).toEqual(defaults);
  });

  it('should update state with set()', async () => {
    await store.set({ foo: 'world' });
    expect(store.get()).toEqual({ foo: 'world', bar: 100 });
    await vi.advanceTimersByTimeAsync(300);
    expect(chrome.storage.local.set).toHaveBeenCalled();
  });

  it('should notify subscribers on set()', async () => {
    const listener = vi.fn();
    store.subscribe(listener);

    listener.mockClear();

    await store.set({ bar: 99 });
    expect(listener).toHaveBeenCalledWith({ foo: 'cached', bar: 99 }, { bar: 99 });
  });

  it('should allow observation of specific keys', async () => {
    const listener = vi.fn();
    store.observe(['foo'], listener);
    listener.mockClear();

    await store.set({ bar: 123 });
    expect(listener).not.toHaveBeenCalled();

    await store.set({ foo: 'new value' });
    expect(listener).toHaveBeenCalledWith({ foo: 'new value' });
  });
});
