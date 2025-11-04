# MailTriage AI - Manifest V3 Chrome Extension

MailTriage AI is a production-ready Chrome Extension (Manifest V3) that helps users triage their Gmail inbox using locally-run AI heuristics. It's built with TypeScript, Vite, and clean architecture principles.

## Features

- **Read-only Triage**: Authenticates with Google and pulls your 200 most recent threads.
- **AI-Powered Bucketing**: Automatically computes a priority score (High / Medium / Low) for each thread.
- **Smart Views**: Special buckets for "Catch Up" (threads that likely need a reply) and "Promotions & Junk".
- **1-Line Summaries**: Provides a quick, AI-generated summary for each thread.
- **User-Approved Actions** (Feature-flagged): Opt-in to apply labels, archive, or delete threads.
- **Safe Deletion**: A "Delete Suggestions" view with a 30-day local recovery queue for all deletions.
- **Privacy First**: All processing is done locally by default. No data is sent to the cloud without your explicit consent.

## Tech Stack

- **Manifest V3**
- **TypeScript**
- **Vite** for bundling
- **Vanilla TS + DOM** for the UI (no heavy frameworks)
- **Tailwind CSS** for styling (scoped to a Shadow DOM)
- **Vitest** for unit testing
- **ESLint** and **Prettier** for code quality

## Getting Started

### 1. Create a Google OAuth 2.0 Client ID

To use the Gmail API, you need to create an OAuth 2.0 Client ID in the Google Cloud Console.

1.  **Go to the Google Cloud Console:** [https://console.cloud.google.com/](https://console.cloud.google.com/)
2.  **Create a new project** (or select an existing one).
3.  **Enable the Gmail API:** Go to "APIs & Services" > "Library", search for "Gmail API", and click "Enable".
4.  **Configure the OAuth consent screen:**
    *   Go to "APIs & Services" > "OAuth consent screen".
    *   Choose **External** and create a new consent screen.
    *   Fill in the required fields (App name, User support email, Developer contact information).
    *   On the "Scopes" page, you don't need to add any scopes here. The extension will request them.
    *   On the "Test users" page, add the Google accounts you'll be using for testing.
5.  **Create Credentials:**
    *   Go to "APIs & Services" > "Credentials".
    *   Click **+ CREATE CREDENTIALS** and select **OAuth client ID**.
    *   For **Application type**, select **Chrome App**.
    *   Give it a name (e.g., "MailTriage AI Dev").
    *   For the **Application ID**, enter your extension's ID. To get this:
        *   Open Chrome and go to `chrome://extensions`.
        *   Make sure "Developer mode" is enabled.
        *   Drag your project's `dist` folder onto the page to load it as an unpacked extension.
        *   Your extension will get an ID. Copy this ID.
    *   Click **Create**.
6.  **Copy the Client ID:** Your new Client ID will be displayed. Copy it.

### 2. Set up the Environment

1.  **Clone the repository.**
2.  **Install dependencies:**
    ```bash
    pnpm install
    ```
3.  **Create a `.env` file:** Copy the contents of `.env.example` to a new file named `.env`.
4.  **Add your Client ID:** In the `.env` file, replace the placeholder with the Client ID you just created.
5.  **Update the Vite config:** The `vite-plugin-web-extension` doesn't directly support `.env` files for the manifest. You will need to manually replace the `__REPLACE_WITH_OAUTH_CLIENT_ID__` placeholder in `vite.config.ts` with your actual Client ID.

### 3. Development

To run the extension in development mode with hot-reloading:

```bash
pnpm dev
```

This will create a `dist` folder.

### 4. Load the Unpacked Extension in Chrome

1.  Open Chrome and navigate to `chrome://extensions`.
2.  Enable **Developer mode**.
3.  Click **Load unpacked**.
4.  Select the `dist` folder from this project.

The MailTriage AI sidebar should now appear when you open or refresh Gmail.

## Scripts

-   `pnpm dev`: Start the development server and watch for changes.
-   `pnpm build`: Build the extension for production.
-   `pnpm test`: Run the unit tests.
-   `pnpm lint`: Lint the codebase.
-   `pnpm format`: Format the code with Prettier.
