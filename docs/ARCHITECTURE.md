# MailTriage AI - Architecture

This document outlines the high-level architecture of the MailTriage AI Chrome extension.

## Core Components

The extension is divided into three main parts:

1.  **Background Service Worker (`/src/background`)**: The persistent brain of the extension.
2.  **Content Script (`/src/content`)**: The UI and logic that runs on the Gmail page.
3.  **Popup (`/src/popup`)**: A simple UI that appears when the extension icon is clicked.

## Data Flow

1.  **Authentication**:
    *   The `auth.ts` module in the background script is responsible for acquiring and refreshing Google OAuth tokens using `chrome.identity.getAuthToken`.
    *   Tokens are cached in `chrome.storage.local` to minimize requests.

2.  **Initial Sync**:
    *   On first install (after the user signs in via the onboarding flow), the `serviceWorker.ts` calls the `gmailClient.ts`.
    *   `gmailClient` fetches the 200 most recent threads from the Gmail API.
    *   The raw thread data is processed into a compact `TriagedThread` format and stored in `chrome.storage.local` using our reactive `Store` from `storage.ts`.

3.  **UI Rendering**:
    *   The `injectSidebar.ts` content script creates a Shadow DOM on the Gmail page to isolate styles.
    *   The main UI component (`sidebar.ts`) messages the background script to get the latest threads and settings from the `Store`.
    *   The `buckets.ts` module takes the raw threads and runs them through the AI classifiers (`priority.ts`, `promos.ts`, `catchup.ts`).
    *   The UI is then rendered reactively based on the categorized data.

## Messaging

Communication between the content script and the background service worker happens via `chrome.runtime.sendMessage`.

-   **Content Script -> Background**:
    -   `GET_STATE`: Requests the entire application state.
    -   `SET_SETTINGS`: Sends updated user settings.
    -   `ARCHIVE_THREAD`, `DELETE_THREAD_PENDING`: Sends commands for user actions.
    -   `COMPLETE_ONBOARDING`: Signals that the user has finished the first-run flow.

-   **Background -> Content Script**:
    -   The background script responds to these messages with the requested data or a confirmation.
    -   `chrome.storage.onChanged` is also used to keep different parts of the extension (like the popup and the content script) in sync if they are open at the same time.

## AI Components

The "AI" is a set of local, deterministic heuristics designed to be fast and explainable.

-   **`summarizerLocal.ts`**: Generates a one-line summary by scoring sentences from the email body.
-   **`priority.ts`**: Calculates a 0-1 priority score based on weighted features like urgent keywords, sender info, and age.
-   **`promos.ts` & `catchup.ts`**: Simple classifiers that use keywords and metadata to bucket emails.

This local-first approach ensures user privacy, as no email content leaves the user's machine by default.
