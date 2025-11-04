import { Mutex } from 'async-mutex';

const TOKEN_CACHE_KEY = 'google_auth_token';
const mutex = new Mutex();

interface AuthToken {
  token: string;
  expiresAt: number;
}

async function fetchToken(scopes: string[], interactive: boolean): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive, scopes }, (token) => {
      if (chrome.runtime.lastError) {
        return reject(new Error(chrome.runtime.lastError.message));
      }
      if (!token) {
        return reject(new Error('Failed to get auth token.'));
      }
      resolve(token);
    });
  });
}

async function getCachedToken(): Promise<AuthToken | null> {
  const result = await chrome.storage.local.get(TOKEN_CACHE_KEY);
  if (result[TOKEN_CACHE_KEY]) {
    const cached = result[TOKEN_CACHE_KEY] as AuthToken;
    // Check if token is expired or close to expiring (5 mins buffer)
    if (cached.expiresAt > Date.now() + 5 * 60 * 1000) {
      return cached;
    }
  }
  return null;
}

async function setCachedToken(token: string): Promise<AuthToken> {
  // Tokens are valid for 1 hour
  const expiresAt = Date.now() + 60 * 60 * 1000;
  const authToken: AuthToken = { token, expiresAt };
  await chrome.storage.local.set({ [TOKEN_CACHE_KEY]: authToken });
  return authToken;
}

export async function getAuthToken(
  scopes: string[] = ['https://www.googleapis.com/auth/gmail.readonly'],
  interactive = false,
): Promise<string> {
  return mutex.runExclusive(async () => {
    const cachedToken = await getCachedToken();
    if (cachedToken) {
      return cachedToken.token;
    }

    const token = await fetchToken(scopes, interactive);
    await setCachedToken(token);
    return token;
  });
}

export async function invalidateToken(): Promise<void> {
  const token = await getAuthToken();
  if (token) {
    // This removes the token from Chrome's cache, forcing a refresh on next getAuthToken call
    await chrome.identity.removeCachedAuthToken({ token });
  }
  await chrome.storage.local.remove(TOKEN_CACHE_KEY);
}

export async function withToken<T>(
  fn: (token: string) => Promise<T>,
  scopes?: string[],
  interactive?: boolean,
): Promise<T> {
  const token = await getAuthToken(scopes, interactive);
  try {
    return await fn(token);
  } catch (error: any) {
    if (error.status === 401) {
      await invalidateToken();
      const newToken = await getAuthToken(scopes, true); // Force interactive prompt
      return await fn(newToken);
    }
    throw error;
  }
}
