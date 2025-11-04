# MailTriage AI - Product Roadmap

This document outlines the planned future development for MailTriage AI, moving from the core MVP to more advanced features.

## Phase 1: MVP (Completed)

-   [x] Read-only triage of the last 200 emails.
-   [x] High / Medium / Low / Catch Up / Promotions buckets.
-   [x] Local, heuristic-based AI for scoring and summarization.
-   [x] Safe, feature-flagged write actions (Archive, Delete).
-   [x] 30-day local recovery queue for deletions.
-   [x] Privacy-first architecture.
-   [x] Comprehensive documentation and tests.

## Phase 2: Auto-Labeling and Smarter Suggestions

-   **Auto-label Suggestions**:
    -   The AI will learn from your manual labeling actions to suggest new labels for recurring senders or topics (e.g., "Invoices", "Project X Updates").
    -   An "Auto-label suggestions" screen where users can accept, rename, or merge suggested labels before applying them.
-   **Improved "Delete Suggestions"**:
    -   More sophisticated heuristics for identifying deletable emails (e.g., expired calendar invites, stale newsletters you never open).
-   **Smart Digest View**:
    -   A daily or weekly "digest" view summarizing the most important emails you missed, with an estimated time to clear the backlog.

## Phase 3: Cloud AI & Performance

-   **Optional Cloud LLM Integration**:
    -   Allow users to opt-in to connect a cloud-based LLM (like GPT-4 or Gemini) for vastly superior summarization and classification.
    -   This will be a premium feature and will require explicit user consent, with clear data-use disclosures.
-   **Incremental Sync**:
    -   Move from fetching the last 200 threads to using the Gmail API's `historyId` for efficient, incremental updates. This will make the extension faster and reduce API usage.
-   **"Load More" Functionality**:
    -   Allow users to load more than the initial 200 threads on demand.

## Phase 4: Advanced Features

-   **Cross-Account Support**:
    -   Allow users to connect and triage multiple Gmail accounts from a single interface.
-   **"Focus Mode"**:
    -   A mode that hides the Medium and Low priority buckets to help users focus on what's most important.
-   **Deeper Calendar Integration**:
    -   Automatically increase the priority of emails related to upcoming events in your Google Calendar.
-   **Natural Language Search**:
    -   "Find that email from Jane about the Q3 budget".

This roadmap is subject to change based on user feedback and technical feasibility.
