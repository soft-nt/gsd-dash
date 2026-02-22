/**
 * Keyboard input handler for TUI.
 * Separates pure key mapping (parseKey) from side-effectful stdin setup.
 */

import * as readline from 'node:readline';
import type { KeyAction } from './types.js';

/** Key information from readline keypress events */
export interface KeyInfo {
  name?: string;
  ctrl?: boolean;
  shift?: boolean;
  meta?: boolean;
}

/**
 * Pure function: maps raw key input to typed KeyAction.
 * This is the testable core of the input system.
 *
 * Priority order:
 * 1. Ctrl+C -> quit
 * 2. Arrow keys -> up/down/back/enter
 * 3. vim keys (hjkl) -> up/down/back/enter
 * 4. Special keys (return, escape, q) -> enter/back/quit
 * 5. Everything else -> unknown
 */
export function parseKey(str: string | undefined, key: KeyInfo | undefined): KeyAction {
  // Handle undefined/null inputs
  if (!key || !key.name) {
    return 'unknown';
  }

  // Priority 1: Ctrl+C always means quit
  if (key.ctrl && key.name === 'c') {
    return 'quit';
  }

  // Priority 2: Arrow keys
  switch (key.name) {
    case 'up':
      return 'up';
    case 'down':
      return 'down';
    case 'left':
      return 'back';
    case 'right':
      return 'enter';
  }

  // Priority 3: Vim navigation (hjkl)
  switch (key.name) {
    case 'k':
      return 'up';
    case 'j':
      return 'down';
    case 'h':
      return 'back';
    case 'l':
      return 'enter';
  }

  // Priority 4: Special keys
  switch (key.name) {
    case 'return':
      return 'enter';
    case 'escape':
      return 'back';
    case 'q':
      return 'quit';
  }

  // Priority 5: Unknown key
  return 'unknown';
}

/**
 * Sets up keyboard input in raw mode.
 * Returns cleanup function to restore terminal state.
 *
 * This function:
 * - Enables keypress events on stdin
 * - Sets terminal to raw mode (if TTY)
 * - Registers keypress listener that dispatches to callback
 * - Registers cleanup on process exit/signal events
 *
 * @param onAction - Callback invoked with parsed KeyAction for each keypress
 * @returns Cleanup function to restore terminal state
 */
export function setupInput(onAction: (action: KeyAction) => void): () => void {
  // Enable keypress events
  readline.emitKeypressEvents(process.stdin);

  // Set raw mode if running in TTY
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }

  // Resume stdin to start receiving events
  process.stdin.resume();

  // Keypress listener: parse key and dispatch action
  const onKeypress = (str: string, key: KeyInfo) => {
    const action = parseKey(str, key);
    onAction(action);
  };

  process.stdin.on('keypress', onKeypress);

  // Cleanup function
  const cleanup = () => {
    process.stdin.removeListener('keypress', onKeypress);
    cleanupInput();
  };

  // Register cleanup on process events
  process.on('exit', cleanup);
  process.on('SIGINT', () => {
    cleanup();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    cleanup();
    process.exit(0);
  });
  process.on('uncaughtException', (err) => {
    cleanup();
    console.error('Uncaught exception:', err);
    process.exit(1);
  });

  return cleanup;
}

/**
 * Cleanup function to restore terminal state.
 * Registered on process exit events.
 *
 * This function:
 * - Restores raw mode to false (if TTY)
 * - Pauses stdin
 */
export function cleanupInput(): void {
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false);
  }
  process.stdin.pause();
}
