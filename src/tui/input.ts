/**
 * Keyboard input handler for TUI.
 * Separates pure key mapping (parseKey) from side-effectful stdin setup.
 */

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
 */
export function parseKey(str: string | undefined, key: KeyInfo | undefined): KeyAction {
  // Stub implementation - will fail tests
  return 'unknown';
}

/**
 * Sets up keyboard input in raw mode.
 * Returns cleanup function to restore terminal state.
 */
export function setupInput(onAction: (action: KeyAction) => void): () => void {
  // TODO: Implementation in GREEN phase
  return () => {};
}

/**
 * Cleanup function to restore terminal state.
 * Registered on process exit events.
 */
export function cleanupInput(): void {
  // TODO: Implementation in GREEN phase
}
