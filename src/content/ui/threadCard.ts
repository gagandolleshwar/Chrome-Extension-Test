import { TriagedThread } from '~/background/types';
import { h } from '../utils/dom';
import { generateLocalSummary } from '../ai/summarizerLocal';
import { why } from '../ai/priority';

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const diff = (Date.now() - date.getTime()) / (1000 * 60 * 60);
  if (diff < 24) return `${Math.floor(diff)}h ago`;
  return date.toLocaleDateString();
}

function handleAction(threadId: string, action: 'ARCHIVE' | 'DELETE') {
    const actionType = action === 'ARCHIVE' ? 'ARCHIVE_THREAD' : 'DELETE_THREAD_PENDING';
    chrome.runtime.sendMessage({ action: actionType, threadId });
    const cardElement = document.querySelector(`[data-thread-id="${threadId}"]`);
    cardElement?.remove();
}

function base64UrlDecode(str: string) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) {
      str += '=';
    }
    return atob(str);
}

function showWhyPopover(button: HTMLElement, signals: string[]) {
    const existingPopover = document.querySelector('.why-popover');
    if (existingPopover) {
        existingPopover.remove();
    }

    const popover = h(
        'div',
        { class: 'why-popover' },
        h('p', { class: 'font-bold mb-2' }, 'Priority Signals'),
        h('ul', { class: 'list-disc list-inside' }, ...signals.map(s => h('li', {}, s)))
    );

    document.body.appendChild(popover);
    const rect = button.getBoundingClientRect();
    popover.style.top = `${rect.bottom + window.scrollY}px`;
    popover.style.left = `${rect.left + window.scrollX - 200}px`;

    // Close on next click
    setTimeout(() => {
        document.addEventListener('click', () => popover.remove(), { once: true });
    }, 0);
}


export function renderThreadCard(
  thread: TriagedThread,
  enableWriteActions: boolean,
): HTMLElement {
  const initialSummary = generateLocalSummary(thread, null);
  const prioritySignals = why(thread);

  const card = h(
    'div',
    { class: 'p-3 border-b border-gray-200 cursor-pointer hover:bg-gray-50 relative', 'data-thread-id': thread.id },
    // ... (rest of the card structure is the same)
    h(
        'div',
        { class: 'flex justify-between items-start' },
        h('p', { class: 'font-bold text-sm' }, thread.participants[0]),
        h('p', { class: 'text-xs text-gray-500' }, formatDate(thread.date)),
      ),
      h('p', { class: 'text-sm text-gray-800 mt-1' }, thread.subject),
      h('p', { class: 'text-xs text-gray-600 mt-1 summary-placeholder' }, initialSummary),
      h(
        'div',
        { class: 'mt-2 flex items-center justify-between' },
        h(
          'div',
          { class: 'flex items-center space-x-2' },
          h('button', { class: 'text-xs text-blue-500 hover:underline why-button' }, 'Why?'),
          h('span',{ class: 'px-2 py-0.5 text-xs bg-gray-200 rounded-full' },'Inbox')
        ),
        enableWriteActions ? h(
          'div',
          { class: 'flex space-x-2' },
          h('button', { class: 'px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded', onClick: (e: Event) => {e.stopPropagation(); handleAction(thread.id, 'ARCHIVE')} }, 'Archive'),
          h('button', { class: 'px-2 py-1 text-xs text-red-500 hover:bg-red-100 rounded', onClick: (e: Event) => {e.stopPropagation(); handleAction(thread.id, 'DELETE')} }, 'Delete'),
        ) : h('div')
      )
  );

  chrome.runtime.sendMessage({ action: 'GET_THREAD_BODY', threadId: thread.id }, (fullThread) => {
    // ... (summary update logic is the same)
    if (fullThread && fullThread.messages && fullThread.messages[0].payload.parts) {
        const part = fullThread.messages[0].payload.parts.find((p: any) => p.mimeType === 'text/plain');
        if (part && part.body && part.body.data) {
          const body = base64UrlDecode(part.body.data);
          const newSummary = generateLocalSummary(thread, body);
          const summaryEl = card.querySelector('.summary-placeholder');
          if (summaryEl) {
            summaryEl.textContent = newSummary;
          }
        }
      }
  });

  const whyButton = card.querySelector('.why-button') as HTMLElement;
  whyButton?.addEventListener('click', (e) => {
    e.stopPropagation();
    showWhyPopover(whyButton, prioritySignals);
  });

  return card;
}
