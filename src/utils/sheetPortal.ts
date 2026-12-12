import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function renderSheet(node: ReactNode) {
  const target =
    (typeof document !== 'undefined' &&
      document.getElementById('iphone-sheet-root')) ||
    document.body;
  return createPortal(node, target);
}

