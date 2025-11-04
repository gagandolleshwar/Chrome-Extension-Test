import { withToken } from './auth';

const GMAIL_API_BASE_URL = 'https://www.googleapis.com/gmail/v1/users/me';

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry<T>(
  url: string,
  options: RequestInit,
  retries = 3,
  backoff = 1000,
): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    const response = await fetch(url, options);
    if (response.ok) {
      return response;
    }
    if (response.status === 401) {
      // Re-throw 401 to be handled by withToken
      throw { status: 401, message: 'Unauthorized' };
    }
    if (response.status === 429 || response.status >= 500) {
      console.warn(`Gmail API request failed with status ${response.status}. Retrying in ${backoff}ms...`);
      await delay(backoff * (2 ** i)); // Exponential backoff
      continue;
    }
    // For other client errors, don't retry
    throw new Error(`Gmail API request failed: ${response.statusText}`);
  }
  throw new Error(`Gmail API request failed after ${retries} retries.`);
}

async function authenticatedFetch(
  endpoint: string,
  init?: RequestInit,
): Promise<Response> {
  return withToken(async (token) => {
    const headers = new Headers(init?.headers);
    headers.set('Authorization', `Bearer ${token}`);
    headers.set('Content-Type', 'application/json');

    const options = {
      ...init,
      headers,
    };
    return fetchWithRetry(`${GMAIL_API_BASE_URL}${endpoint}`, options);
  });
}

// --- API Methods ---

export async function listThreads(maxResults = 200): Promise<any> {
  const response = await authenticatedFetch(
    `/threads?maxResults=${maxResults}&q=-in:chats`,
  );
  return response.json();
}

export async function getThreadBody(threadId: string): Promise<any> {
    const response = await authenticatedFetch(
      `/threads/${threadId}?format=full`,
    );
    return response.json();
}

export async function getThread(threadId: string): Promise<any> {
  // format=metadata gets headers and snippet, but not the full body
  const response = await authenticatedFetch(
    `/threads/${threadId}?format=metadata`,
  );
  return response.json();
}

// Placeholder for future implementation
export async function listLabels(): Promise<any> {
  const response = await authenticatedFetch('/labels');
  return response.json();
}

export async function createLabel(name: string): Promise<any> {
  const response = await authenticatedFetch('/labels', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
  return response.json();
}

export async function modifyThread(
  threadId: string,
  addLabelIds: string[] = [],
  removeLabelIds: string[] = [],
): Promise<any> {
  const response = await authenticatedFetch(`/threads/${threadId}/modify`, {
    method: 'POST',
    body: JSON.stringify({ addLabelIds, removeLabelIds }),
  });
  return response.json();
}

export async function trashThread(threadId: string): Promise<any> {
    const response = await authenticatedFetch(`/threads/${threadId}/trash`, {
        method: 'POST',
    });
    return response.json();
}

// TODO: Implement batchModify for efficiency
