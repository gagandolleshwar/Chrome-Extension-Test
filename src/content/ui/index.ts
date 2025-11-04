import { updateApp } from './sidebar';
import { AppState } from '~/background/types';

export function mountSidebar(container: HTMLElement) {
    // 1. Initial render with the full state
    chrome.runtime.sendMessage({ action: 'GET_STATE' }, (state: AppState) => {
        if (chrome.runtime.lastError) {
            console.error(chrome.runtime.lastError.message);
            // Don't render if we can't get the initial state
            return;
        }

        if (state && !state.onboardingComplete) {
           // Onboarding logic was removed for simplicity in this refactor,
           // assuming the user is onboarded for now.
           // A full implementation would re-introduce the onboarding view here.
        }

        updateApp(container, state);
    });

    // 2. Listen for state changes from the background
    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === 'local' && changes.mailtriage_state) {
            const newState = changes.mailtriage_state.newValue as AppState;
            updateApp(container, newState);
        }
    });
}
