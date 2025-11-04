// A tiny DOM manipulation helper library.

type Child = HTMLElement | string | null | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: Record<string, any>,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);

  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.substring(2).toLowerCase(), value);
      } else if (key === 'className' || key === 'class') {
        el.className = value;
      } else {
        el.setAttribute(key, String(value));
      }
    }
  }

  for (const child of children) {
    if (child) {
      el.append(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }

  return el;
}

export function mount(el: HTMLElement, parent: HTMLElement) {
  parent.appendChild(el);
}

export function replace(oldEl: HTMLElement, newEl: HTMLElement) {
  oldEl.parentNode?.replaceChild(newEl, oldEl);
}

export function on(
  el: HTMLElement,
  event: string,
  handler: EventListenerOrEventListenerObject,
  options?: boolean | AddEventListenerOptions,
) {
  el.addEventListener(event, handler, options);
  return () => el.removeEventListener(event, handler, options);
}

export function cls(...tokens: (string | false | null | undefined)[]): string {
  return tokens.filter(Boolean).join(' ');
}
