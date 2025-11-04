import styles from './ui/styles.css?inline';
import { mountSidebar } from './ui';

let host: HTMLElement | null = null;

function injectSidebar() {
  if (document.getElementById('mailtriage-ai-sidebar-host')) {
    return;
  }

  host = document.createElement('div');
  host.id = 'mailtriage-ai-sidebar-host';
  host.style.position = 'fixed';
  host.style.top = '0';
  host.style.right = '0';
  host.style.width = '350px';
  host.style.height = '100vh';
  host.style.zIndex = '9999';
  host.style.borderLeft = '1px solid #e0e0e0';
  host.style.backgroundColor = '#ffffff';
  host.style.boxShadow = '-2px 0 5px rgba(0,0,0,0.1)';
  document.body.appendChild(host);

  const shadowRoot = host.attachShadow({ mode: 'open' });
  const styleEl = document.createElement('style');
  styleEl.textContent = styles;
  shadowRoot.appendChild(styleEl);

  const appContainer = document.createElement('div');
  appContainer.id = 'mailtriage-ai-app-root';
  appContainer.className = 'h-full';
  shadowRoot.appendChild(appContainer);

  mountSidebar(appContainer);
}

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'TOGGLE_SIDEBAR') {
        if (host) {
            host.style.display = host.style.display === 'none' ? 'block' : 'none';
        }
    } else if (request.action === 'OPEN_SETTINGS') {
        if (host) {
            host.style.display = 'block';
            // This is a bit of a hack. A better way would be to have a proper
            // state management system in the content script.
            setTimeout(() => {
                const settingsButton = host?.shadowRoot?.querySelector('button');
                if (settingsButton?.textContent?.includes('⚙️')) {
                    settingsButton.click();
                }
            }, 100);
        }
    }
});


if (document.readyState === 'complete') {
  injectSidebar();
} else {
  window.addEventListener('load', injectSidebar);
}
