import { h } from '../utils/dom';
import { RecoveryAction } from '~/background/types';

function renderRecoveryItem(
  action: RecoveryAction,
  onRestore: () => void,
) {
  return h(
    'div',
    { class: 'p-3 border-b border-gray-200 flex justify-between items-center' },
    h(
      'div',
      {},
      h('p', { class: 'text-sm font-semibold' }, `Action: ${action.action}`),
      h('p', { class: 'text-xs text-gray-600' }, `Thread ID: ${action.threadId}`),
      h('p', { class: 'text-xs text-gray-500' }, `Recovers in: ${Math.ceil((action.recoveryUntil - Date.now()) / (1000 * 3600 * 24))} days`),
    ),
    h('button', { class: 'px-2 py-1 text-xs text-blue-500 hover:bg-blue-100 rounded', onClick: onRestore }, 'Restore'),
  );
}

export function renderRecoveryView(
  recoveryQueue: Record<string, RecoveryAction>,
): HTMLElement {
  const actions = Object.values(recoveryQueue);

  if (actions.length === 0) {
    return h(
      'div',
      { class: 'p-4 text-center text-gray-500' },
      'No pending actions to recover.',
    );
  }

  return h(
    'div',
    {},
    h(
      'div', {class: 'p-3 bg-blue-50 border-b border-blue-200'},
      h('p', {class: 'text-xs text-blue-800'}, 'These actions will be finalized automatically after 30 days. You can restore them before that.'),
      h('button', {
          class: 'mt-2 w-full px-2 py-1 text-sm bg-red-500 text-white rounded',
          onClick: () => chrome.runtime.sendMessage({ action: 'FINALIZE_ACTIONS' }),
        },
        'Finalize All Actions Now')
    ),
    ...actions.map((action) =>
      renderRecoveryItem(action, () => {
        chrome.runtime.sendMessage({ action: 'RESTORE_ACTION', threadId: action.threadId });
      }),
    ),
  );
}
