# Privacy Policy for MailTriage AI

**Last Updated: [Current Date]**

Your privacy is critically important to us. This document outlines how MailTriage AI handles your data.

## The Golden Rule: Local First

**By default, MailTriage AI processes all your data on your local machine.** Your emails, your authentication tokens, and your settings are never sent to our servers or any third-party service.

## Data We Store (Locally)

To function, the extension stores the following information on your computer using `chrome.storage.local`:

-   **Google OAuth Token**: A temporary token that allows the extension to access your Gmail data on your behalf. This is stored securely by Chrome.
-   **Email Metadata**: A cached copy of the last 200 email threads you've received (sender, subject, snippet, date). This is used to make the sidebar load quickly. Message bodies are not stored.
-   **Settings**: Your preferences for the extension, such as priority thresholds.
-   **Recovery Queue**: A list of actions (like deletions) that you've approved but can be undone for 30 days.

## How to Delete Your Data

You can delete all locally stored data at any time by going to the **Settings** panel in the extension and clicking "Delete Local Data".

## Permissions (Scopes)

We are committed to requesting the minimum permissions required to provide the extension's features.

1.  **`gmail.readonly`** (Requested on first use):
    -   This is the default and minimum scope required.
    -   It allows the extension to read your email metadata to analyze and display it in the sidebar.

2.  **`gmail.modify`** and **`gmail.labels`** (Requested only when you enable "Write Actions"):
    -   These scopes are **optional**.
    -   They are only requested if you explicitly turn on features like applying labels, archiving, or deleting emails.
    -   We will show you a clear pop-up explaining why we need these permissions before you are asked to approve them.

You can revoke these permissions at any time from your Google Account's security settings page.

## Optional Cloud AI Features

In the future, we may offer optional features that use cloud-based AI for more advanced analysis (e.g., better summaries).

-   These features will always be **opt-in**.
-   Before you enable them, we will clearly explain what data is being sent.
-   We will only send the minimum amount of non-personally-identifiable information required for the feature to work.

## Contact Us

If you have any questions about this privacy policy, please contact us at [email protected]
