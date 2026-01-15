'use client';

import { useEffect, useCallback } from 'react';

interface ShortcutHandlers {
  onQuickAdd?: () => void;
  onSearch?: () => void;
  onToggleView?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Allow Escape to work in inputs
        if (event.key === 'Escape' && handlers.onEscape) {
          handlers.onEscape();
        }
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modKey = isMac ? event.metaKey : event.ctrlKey;

      // Cmd/Ctrl + K: Quick Add
      if (modKey && event.key === 'k') {
        event.preventDefault();
        handlers.onQuickAdd?.();
        return;
      }

      // Cmd/Ctrl + /: Search
      if (modKey && event.key === '/') {
        event.preventDefault();
        handlers.onSearch?.();
        return;
      }

      // Cmd/Ctrl + .: Toggle view
      if (modKey && event.key === '.') {
        event.preventDefault();
        handlers.onToggleView?.();
        return;
      }

      // Escape: Close modals/drawers
      if (event.key === 'Escape') {
        handlers.onEscape?.();
        return;
      }

      // N: Quick add (without modifier when not in input)
      if (event.key === 'n' && !modKey) {
        event.preventDefault();
        handlers.onQuickAdd?.();
        return;
      }

      // /: Search (without modifier)
      if (event.key === '/' && !modKey) {
        event.preventDefault();
        handlers.onSearch?.();
        return;
      }
    },
    [handlers]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Shortcut display helpers
export function getShortcutKey(action: 'quickAdd' | 'search' | 'toggleView'): string {
  const isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const mod = isMac ? '⌘' : 'Ctrl';

  switch (action) {
    case 'quickAdd':
      return `${mod}+K or N`;
    case 'search':
      return `${mod}+/ or /`;
    case 'toggleView':
      return `${mod}+.`;
    default:
      return '';
  }
}
