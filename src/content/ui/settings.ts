import { h } from '../utils/dom';
import { AppSettings } from '~/background/types';

// Simple toggle component
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return h(
    'label',
    { class: 'flex items-center justify-between cursor-pointer' },
    h('span', { class: 'text-sm text-gray-700' }, label),
    h(
      'div',
      { class: 'relative' },
      h('input', {
        type: 'checkbox',
        class: 'sr-only',
        checked,
        onChange: (e: Event) => onChange((e.target as HTMLInputElement).checked),
      }),
      h('div', { class: `block w-10 h-6 rounded-full ${checked ? 'bg-blue-500' : 'bg-gray-300'}` }),
      h('div', {
        class: `dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${
          checked ? 'transform translate-x-4' : ''
        }`,
      }),
    ),
  );
}

// Simple slider component
function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
    return h(
      'label',
      { class: 'block' },
      h('span', { class: 'text-sm text-gray-700' }, `${label}: ${value}`),
      h('input', {
        type: 'range',
        class: 'w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer',
        min,
        max,
        step: 0.1,
        value,
        onInput: (e: Event) => onChange(parseFloat((e.target as HTMLInputElement).value)),
      }),
    );
  }

export function renderSettings(
  settings: AppSettings,
  onSettingChange: (key: keyof AppSettings, value: any) => void,
): HTMLElement {
  return h(
    'div',
    { class: 'p-4 space-y-4' },
    h('h2', { class: 'text-lg font-bold border-b pb-2' }, 'Settings'),

    // --- Feature Flags ---
    h(
        'div', {class: 'space-y-3'},
        h('p', {class: 'font-semibold text-sm'}, 'Features'),
        Toggle({
            label: 'Read-only Mode',
            checked: settings.readOnlyMode,
            onChange: (val) => onSettingChange('readOnlyMode', val),
        }),
        Toggle({
            label: 'Enable Write Actions',
            checked: settings.enableWriteActions,
            onChange: (val) => onSettingChange('enableWriteActions', val),
        }),
    ),

    // --- Thresholds ---
    h(
        'div', {class: 'space-y-3 pt-4 border-t'},
        h('p', {class: 'font-semibold text-sm'}, 'Triage Thresholds'),
        Slider({
            label: 'High Priority',
            value: settings.thresholdHigh,
            min: 0, max: 1,
            onChange: (val) => onSettingChange('thresholdHigh', val),
        }),
        Slider({
            label: 'Medium Priority',
            value: settings.thresholdLow,
            min: 0, max: 1,
            onChange: (val) => onSettingChange('thresholdLow', val),
        }),
    ),

    // --- Other Settings ---
    h(
        'div', {class: 'space-y-3 pt-4 border-t'},
        h('p', {class: 'font-semibold text-sm'}, 'Other'),
         h(
            'label',
            { class: 'block' },
            h('span', { class: 'text-sm text-gray-700' }, `Catch-up sensitivity (hours)`),
            h('input', {
                type: 'number',
                class: 'w-full p-1 border rounded',
                value: settings.catchupAgeHours,
                onInput: (e: Event) => onSettingChange('catchupAgeHours', parseInt((e.target as HTMLInputElement).value)),
            }),
         )
    )
  );
}
