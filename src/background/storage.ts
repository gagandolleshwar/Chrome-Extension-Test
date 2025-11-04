import { debounce } from '~/content/utils/throttle';

type Listener<T> = (state: T, changes?: Partial<T>) => void;

export interface Store<T> {
  get(): T;
  set(patch: Partial<T>): Promise<void>;
  subscribe(fn: Listener<T>): () => void;
  observe<K extends keyof T>(
    keys: K[],
    fn: Listener<Pick<T, K>>,
  ): () => void;
  ready: () => Promise<void>;
}

export function createStore<T extends object>(
  defaults: T,
  key: string,
): Store<T> {
  let state: T = { ...defaults };
  const listeners = new Set<Listener<T>>();

  const readyPromise = new Promise<void>((resolve) => {
    chrome.storage.local.get(key).then((result) => {
      if (result[key]) {
        state = { ...defaults, ...result[key] };
        listeners.forEach((fn) => fn(state));
      }
      resolve();
    });
  });

  const writeToStorage = debounce((newState: T) => {
    chrome.storage.local.set({ [key]: newState });
  }, 200);

  // Listen for changes from other extension contexts
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes[key]) {
      const oldState = state;
      const newState = { ...state, ...changes[key].newValue };
      state = newState;

      const changedKeys = Object.keys(changes[key].newValue) as (keyof T)[];
      const changePatch = changedKeys.reduce((acc, k) => {
        acc[k] = newState[k];
        return acc;
      }, {} as Partial<T>);

      listeners.forEach((fn) => fn(state, changePatch));
    }
  });

  return {
    get(): T {
      return state;
    },

    async set(patch: Partial<T>): Promise<void> {
      const oldState = state;
      const newState = { ...state, ...patch };
      state = newState;

      listeners.forEach((fn) => fn(state, patch));
      return writeToStorage(newState);
    },

    subscribe(fn: Listener<T>): () => void {
      listeners.add(fn);
      // Immediate replay with current state
      fn(state);
      return () => listeners.delete(fn);
    },

    observe<K extends keyof T>(
      keys: K[],
      fn: Listener<Pick<T, K>>,
    ): () => void {
      const wrapper: Listener<T> = (newState, changes) => {
        if (!changes || keys.some((k) => k in changes)) {
          const relevantChanges = keys.reduce((acc, k) => {
            acc[k] = newState[k];
            return acc;
          }, {} as Pick<T, K>);
          fn(relevantChanges);
        }
      };

      listeners.add(wrapper);
      // Immediate replay
      const initialState = keys.reduce((acc, k) => {
        acc[k] = state[k];
        return acc;
      }, {} as Pick<T, K>);
      fn(initialState);

      return () => listeners.delete(wrapper);
    },

    ready: () => readyPromise,
  };
}
