# MailTriage AI - Gmail API Scopes

This document details which Google API scopes the extension uses and why. We are committed to the principle of least privilege, requesting only the permissions necessary to function.

## Phase 1: Read-Only Mode (Default)

On initial installation and sign-in, the extension requests a single scope:

### `https://www.googleapis.com/auth/gmail.readonly`

-   **When is it requested?**: During the initial onboarding flow when the user clicks "Sign in with Google".
-   **Why is it needed?**: This scope is essential for the core functionality of the extension. It allows MailTriage AI to:
    -   Read the headers, labels, and snippets of your recent email threads.
    -   Analyze this metadata locally to categorize your emails.
    -   Display the triaged lists and one-line summaries in the sidebar.
-   **What it CANNOT do**: This scope does **not** allow the extension to modify, send, or delete any of your emails.

---

## Phase 2: Write Actions (User Opt-In)

If a user decides to enable features that modify their mailbox, the extension will request two additional scopes in a single, separate request.

### `https://www.googleapis.com/auth/gmail.modify`
### `https://www.googleapis.com/auth/gmail.labels`

-   **When are they requested?**: Only when the user goes to **Settings** and toggles on the "Enable Write Actions" feature. A pop-up will appear, triggered by `chrome.identity.getAuthToken`, asking the user to approve these new permissions.
-   **Why are they needed?**:
    -   `gmail.modify` is required to **archive** or **delete** threads.
    -   `gmail.labels` is required to **create new labels** and **apply or remove labels** from threads.
-   **What happens if the user denies?**: If the user does not approve the request, the "Enable Write Actions" toggle will be reverted to the "off" state. The extension will continue to function in read-only mode.
