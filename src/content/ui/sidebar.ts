import { h } from '../utils/dom';
import { BucketId, Buckets, renderBucket } from './buckets';
import { TriagedThread, AppSettings, AppState } from '~/background/types';
import { renderSettings } from './settings';
import { renderDeleteSuggestionsView } from './deleteSuggestionsView';
import { renderRecoveryView } from './recoveryView';

type View = 'buckets' | 'settings';
type Tab = BucketId | 'Delete Suggestions' | 'Recover';

let activeView: View = 'buckets';
let activeTab: Tab = 'High';
let currentAppState: AppState | null = null;
let appContainer: HTMLElement | null = null;

function renderHeader() {
  return h(
    'header',
    { class: 'p-4 border-b border-gray-200 flex justify-between items-center' },
    h('h1', { class: 'text-lg font-bold' }, activeView === 'buckets' ? 'MailTriage AI' : 'Settings'),
    h(
      'button',
      {
        class: 'w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-white',
        onClick: () => {
          activeView = activeView === 'buckets' ? 'settings' : 'buckets';
          renderApp(appContainer!);
        },
      },
      activeView === 'buckets' ? '⚙️' : '←',
    ),
  );
}

function renderTabs() {
  if (activeView !== 'buckets' || !currentAppState) return null;

  const tabIds: Tab[] = ['High', 'Medium', 'Low', 'Catch Up', 'Promotions'];
  if (currentAppState.settings.showDeleteSuggestions && currentAppState.settings.enableWriteActions) {
    tabIds.push('Delete Suggestions');
  }
  if (Object.keys(currentAppState.recoveryQueue).length > 0) {
    tabIds.push('Recover');
  }

  const nav = h(
    'nav',
    { class: 'p-2 border-b border-gray-200' },
    h(
      'div',
      { class: 'flex space-x-2' },
      ...tabIds.map((tabId) =>
        h(
          'button',
          {
            'data-tab-id': tabId,
            class: `px-3 py-1 text-sm font-medium rounded-full ${
              activeTab === tabId
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700'
            }`,
            onClick: () => {
              activeTab = tabId;
              renderApp(appContainer!);
            },
          },
          tabId,
        ),
      ),
    ),
  );
  return nav;
}

function handleSettingChange(key: keyof AppSettings, value: any) {
    if (!currentAppState) return;
    const newSettings = { ...currentAppState.settings, [key]: value };
    currentAppState.settings = newSettings;
    chrome.runtime.sendMessage({ action: 'SET_SETTINGS', settings: newSettings });
    renderApp(appContainer!);
}

function renderContentArea() {
  if (!currentAppState) {
    return h('main', { class: 'p-2' }, h('p', {}, 'Loading...'));
  }

  if (activeView === 'settings') {
    return renderSettings(currentAppState.settings, handleSettingChange);
  }

  const buckets = triageThreads(Object.values(currentAppState.threads), currentAppState.settings);

  if (activeTab === 'Delete Suggestions') {
    return h(
        'main', { class: 'overflow-y-auto flex-grow' },
        renderDeleteSuggestionsView(Object.values(currentAppState.threads))
    );
  }

  if (activeTab === 'Recover') {
    return h(
      'main', { class: 'overflow-y-auto flex-grow' },
      renderRecoveryView(currentAppState.recoveryQueue)
    );
  }

  const threadsForActiveTab = buckets[activeTab] || [];
  return h(
    'main', { class: 'p-2 overflow-y-auto flex-grow' },
    renderBucket(activeTab, threadsForActiveTab, currentAppState.settings.enableWriteActions),
  );
}

function renderApp(container: HTMLElement) {
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
  const sidebar = h(
    'div',
    { class: 'h-full flex flex-col bg-white' },
    renderHeader(),
    renderTabs(),
    renderContentArea(),
  );
  container.appendChild(sidebar);
}

export function updateApp(container: HTMLElement, state: AppState) {
  appContainer = container;
  currentAppState = state;
  renderApp(container);
}
