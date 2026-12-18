import { useEffect, useRef } from 'react';

// Rule 32: the browser tab names the current screen, and when the screen changes
// the focus moves to the page heading (not on first load).
// moveFocus is false where something else, such as a dialog, looks after the focus.
export default function useScreenName(name: string, site: string, moveFocus = true) {
  const shown = useRef(name);

  useEffect(() => {
    document.title = `${name} · ${site}`;
    if (shown.current === name) return;
    shown.current = name;
    const heading = document.querySelector<HTMLElement>('main h1');
    if (!moveFocus || !heading) return;
    heading.tabIndex = -1;
    heading.style.outline = 'none';
    heading.focus({ preventScroll: true });
  }, [name, site, moveFocus]);
}
