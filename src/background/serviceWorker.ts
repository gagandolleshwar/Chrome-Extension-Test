import { createStore, Store } from './storage';
import * as gmailClient from './gmailClient';
import { AppSettings, AppState, TriagedThread } from './types';
import { getAuthToken, invalidateToken } from './auth';

// --- Store Initialization ---

const defaultSettings: AppSettings = {
  readOnlyMode: true,
  enableWriteActions: false,
  showDeleteSuggestions: false,
  thresholdHigh: 0.7,
  thresholdLow: 0.4,
  catchupAgeHours: 48,
  useCloudAI: false,
};

const store: Store<AppState> = createStore<AppState>({
  settings: defaultSettings,
  threads: {},
  recoveryQueue: {},
  onboardingComplete: false,
  lastSync: null,
}, 'mailtriage_state');

// --- Sync Logic ---

async function performInitialSync() {
  console.log('Performing initial sync...');
  try {
    const { threads: threadMetas } = await gmailClient.listThreads(200);

    if (!threadMetas || threadMetas.length === 0) {
      console.log('No threads found.');
      return;
    }

    const newThreads: Record<string, TriagedThread> = {};

    await Promise.all(
      threadMetas.map(async (meta: { id: string; historyId: string }) => {
        const threadData = await gmailClient.getThread(meta.id);

        const subjectHeader = threadData.messages[0].payload.headers.find(
          (h: any) => h.name.toLowerCase() === 'subject'
        );
        const fromHeader = threadData.messages[0].payload.headers.find(
          (h: any) => h.name.toLowerCase() === 'from'
        );

        newThreads[threadData.id] = {
          id: threadData.id,
          historyId: threadData.historyId,
          snippet: threadData.snippet,
          subject: subjectHeader?.value || '',
          participants: [fromHeader?.value || ''],
          date: parseInt(threadData.messages[0].internalDate, 10),
          labels: threadData.messages[0].labelIds || [],
        };
      })
    );

    await store.set({ threads: newThreads, lastSync: Date.now() });
    console.log(`Initial sync complete. Fetched ${Object.keys(newThreads).length} threads.`);

  } catch (error) {
    console.error('Error during initial sync:', error);
  }
}

// --- Scope Escalation ---
async function handleScopeEscalation(): Promise<boolean> {
    try {
        await invalidateToken(); // Invalidate the old readonly token
        await getAuthToken(
            ['https://www.googleapis.com/auth/gmail.modify', 'https://www.googleapis.com/auth/gmail.labels'],
            true // Force interactive prompt
        );
        console.log('Gmail modify scopes granted.');
        return true;
    } catch (error) {
        console.error('Failed to get modify scopes:', error);
        return false;
    }
}


// --- Recovery Queue Logic ---

function addToActionQueue(threadId: string, action: 'ARCHIVE' | 'DELETE') {
    const state = store.get();
    const thread = state.threads[threadId];
    if (!thread) return;

    const newAction = {
        threadId,
        action,
        originalLabelIds: thread.labels,
        recoveryUntil: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
    };

    store.set({
        recoveryQueue: {
            ...state.recoveryQueue,
            [threadId]: newAction,
        },
        // Optimistically remove the thread from the main view
        threads: Object.fromEntries(Object.entries(state.threads).filter(([id]) => id !== threadId)),
    });
}

// --- Event Listeners ---

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Initial sync is now triggered after onboarding.
    console.log("Extension installed. Onboarding will be shown.");
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  } else if (request.action === 'GET_THREAD_BODY') {
    gmailClient.getThreadBody(request.threadId).then(sendResponse);
    return true; // Keep the message channel open for the async response
  if (request.action === 'GET_STATE') {
    sendResponse(store.get());
  } else if (request.action === 'GET_THREADS') {
    sendResponse(store.get().threads);
  } else if (request.action === 'GET_SETTINGS') {
    sendResponse(store.get().settings);
  } else if (request.action === 'ARCHIVE_THREAD') {
    addToActionQueue(request.threadId, 'ARCHIVE');
  } else if (request.action === 'DELETE_THREAD_PENDING') {
    addToActionQueue(request.threadId, 'DELETE');
  } else if (request.action === 'RESTORE_ACTION') {
    const state = store.get();
    const actionToRestore = state.recoveryQueue[request.threadId];
    if (actionToRestore) {
        // A full implementation would re-fetch the thread data.
        // For now, we'll just create a placeholder.
        const restoredThread: TriagedThread = {
            id: actionToRestore.threadId,
            historyId: '',
            snippet: 'Restored thread - snippet unavailable',
            subject: 'Restored Thread',
            participants: [],
            date: Date.now(),
            labels: actionToRestore.originalLabelIds,
        };
        const newQueue = { ...state.recoveryQueue };
        delete newQueue[request.threadId];
        store.set({
            recoveryQueue: newQueue,
            threads: { ...state.threads, [request.threadId]: restoredThread },
        });
    }
  } else if (request.action === 'FINALIZE_ACTIONS') {
    const state = store.get();
    const queue = state.recoveryQueue;
    Object.values(queue).forEach(action => {
        if (action.action === 'ARCHIVE') {
            gmailClient.modifyThread(action.threadId, [], ['INBOX']);
        } else if (action.action === 'DELETE') {
            gmailClient.trashThread(action.threadId);
        }
    });
    store.set({ recoveryQueue: {} }); // Clear the queue
  } else if (request.action === 'COMPLETE_ONBOARDING') {
    store.set({ onboardingComplete: true });
    performInitialSync(); // Trigger the first sync after sign-in
  } else if (request.action === 'SET_SETTINGS') {
    const { settings: newSettings } = request;
    const oldSettings = store.get().settings;

    // Check if write actions are being enabled
    if (newSettings.enableWriteActions && !oldSettings.enableWriteActions) {
        handleScopeEscalation().then(success => {
            if (success) {
                store.set({ settings: newSettings });
            } else {
                // If they deny, revert the setting change
                store.set({ settings: { ...newSettings, enableWriteActions: false } });
            }
        });
    } else {
        store.set({ settings: newSettings });
    }

  }
  return true;
});

console.log('Service worker started.');