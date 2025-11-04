import { h } from '../utils/dom';
import { TriagedThread } from '~/background/types';
import { identifyDeletionCandidates } from '../ai/deleteSuggestions';

function renderCandidateCard(
  thread: TriagedThread,
  reason: string,
  onDelete: () => void,
) {
  return h(
    'div',
    { class: 'p-3 border-b border-gray-200 flex justify-between items-center' },
    h(
      'div',
      {},
      h('p', { class: 'text-sm font-semibold' }, thread.subject),
      h('p', { class: 'text-xs text-gray-600' }, reason),
    ),
    h(
      'div',
      { class: 'flex space-x-2' },
      h('button', { class: 'px-2 py-1 text-xs text-red-500 hover:bg-red-100 rounded', onClick: onDelete }, 'Delete'),
      h('button', { class: 'px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded' }, 'Keep'),
    ),
  );
}

export function renderDeleteSuggestionsView(
  threads: TriagedThread[],
): HTMLElement {
  const candidates = identifyDeletionCandidates(threads);

  if (candidates.length === 0) {
    return h(
      'div',
      { class: 'p-4 text-center text-gray-500' },
      'No deletion suggestions at this time.',
    );
  }

  return h(
    'div',
    {},
    h(
        'div', {class: 'p-3 bg-yellow-50 border-b border-yellow-200'},
        h('p', {class: 'text-xs text-yellow-800'}, 'These emails will be moved to a 30-day recovery queue before final deletion.'),
        h('button', {class: 'mt-2 w-full px-2 py-1 text-sm bg-blue-500 text-white rounded'}, 'Finalize Deletes Now')
    ),
    ...candidates.map(({ thread, reason }) =>
      renderCandidateCard(thread, reason, () => {
        // Send a message to the background script to queue the deletion
        chrome.runtime.sendMessage({ action: 'DELETE_THREAD_PENDING', threadId: thread.id });
        // Optimistically remove the card from the UI
        const cardElement = document.querySelector(`[data-thread-id="${thread.id}"]`);
        cardElement?.remove();
      }),
    ),
  );
}
