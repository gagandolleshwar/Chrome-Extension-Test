import { h } from '../utils/dom';

type OnboardingStep = 1 | 2 | 3;

interface OnboardingProps {
  step: OnboardingStep;
  onNavigate: (nextStep: OnboardingStep) => void;
  onSignIn: () => void;
  onComplete: () => void;
}

function renderStep1({ onSignIn }: OnboardingProps) {
  return h(
    'div',
    { class: 'p-6 text-center' },
    h('h2', { class: 'text-xl font-bold mb-2' }, 'Welcome to MailTriage AI'),
    h('p', { class: 'text-sm text-gray-600 mb-6' }, 'We’ll analyze your recent emails locally to create High/Medium/Low buckets. By default, no changes are made to your mailbox.'),
    h('button', { class: 'w-full bg-blue-500 text-white py-2 rounded font-semibold', onClick: onSignIn }, 'Sign in with Google'),
    h('a', { href: 'privacy.html', target: '_blank', class: 'text-xs text-gray-500 mt-4 block hover:underline' }, 'Learn how your data is used'),
  );
}

function renderStep2({ onNavigate }: OnboardingProps) {
    return h(
      'div',
      { class: 'p-6 text-center' },
      h('h2', { class: 'text-xl font-bold mb-2' }, 'Triage at a glance'),
      h('p', { class: 'text-sm text-gray-600 mb-6' }, 'High = likely urgent; Catch Up = needs a reply; Promotions = ads/newsletters. Click a card to open the thread.'),
      h('p', { class: 'text-xs text-gray-500' }, 'Tip: You can tweak thresholds in Settings.'),
      h('button', { class: 'w-full bg-blue-500 text-white py-2 rounded font-semibold mt-4', onClick: () => onNavigate(3) }, 'Next'),
    );
}

function renderStep3({ onComplete }: OnboardingProps) {
    return h(
      'div',
      { class: 'p-6 text-center' },
      h('h2', { class: 'text-xl font-bold mb-2' }, 'Enable actions (optional)'),
      h('p', { class: 'text-sm text-gray-600 mb-6' }, 'Apply labels, archive, or delete—only when you opt in. We’ll ask for extra permissions and keep a 30-day undo queue.'),
      // Toggles would go here, but for simplicity, we'll just have the button.
      h('button', { class: 'w-full bg-blue-500 text-white py-2 rounded font-semibold mt-4', onClick: onComplete }, 'Start in Read-only Mode'),
    );
}


export function renderOnboarding(props: OnboardingProps): HTMLElement {
  switch (props.step) {
    case 1: return renderStep1(props);
    case 2: return renderStep2(props);
    case 3: return renderStep3(props);
  }
}
