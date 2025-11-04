// Represents the compact thread metadata we store locally.
export interface TriagedThread {
  id: string;
  historyId: string;
  snippet: string;
  subject: string;
  participants: string[];
  date: number; // Unix timestamp
  labels: string[];
}

// Defines a pending action in the recovery queue.
export interface RecoveryAction {
  threadId: string;
  action: 'ARCHIVE' | 'DELETE' | 'ADD_LABEL';
  addedLabel?: string;
  originalLabelIds: string[];
  recoveryUntil: number; // Unix timestamp for 30-day expiry
}

// Defines the structure of our application's settings.
export interface AppSettings {
  readOnlyMode: boolean;
  enableWriteActions: boolean;
  showDeleteSuggestions: boolean;
  thresholdHigh: number;
  thresholdLow: number;
  catchupAgeHours: number;
  useCloudAI: boolean;
}

// Defines the schema for our entire local storage.
export interface AppState {
  settings: AppSettings;
  threads: Record<string, TriagedThread>;
  recoveryQueue: Record<string, RecoveryAction>; // Keyed by threadId
  onboardingComplete: boolean;
  lastSync: number | null;
}
