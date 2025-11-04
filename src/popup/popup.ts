// The content script needs a way to respond to these messages.
// For now, this sends a message that will be unhandled.
// We'll add the listener in the content script later.

document.getElementById('open-sidebar')?.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'TOGGLE_SIDEBAR' });
    }
  });
});

document.getElementById('open-settings')?.addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'OPEN_SETTINGS' });
        }
      });
});
