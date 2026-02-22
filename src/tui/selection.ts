/**
 * Pure state management functions for TUI list selection (cursor movement).
 * All functions are pure and return new objects (immutable pattern).
 */

import type { SelectionState } from './types.js';

/**
 * Create a new selection state for a list.
 * @param itemCount - Number of items in the list
 * @returns A new SelectionState at index 0 (or -1 if list is empty)
 */
export function createSelection(itemCount: number): SelectionState {
  // Placeholder - will be implemented in GREEN phase
  throw new Error('Not implemented');
}

/**
 * Move selection up (decrement index), clamped at 0.
 * @param state - Current selection state
 * @returns A new SelectionState with index decremented
 */
export function moveUp(state: SelectionState): SelectionState {
  // Placeholder - will be implemented in GREEN phase
  throw new Error('Not implemented');
}

/**
 * Move selection down (increment index), clamped at itemCount - 1.
 * @param state - Current selection state
 * @returns A new SelectionState with index incremented
 */
export function moveDown(state: SelectionState): SelectionState {
  // Placeholder - will be implemented in GREEN phase
  throw new Error('Not implemented');
}

/**
 * Reset selection to top of list (index 0 or -1 if empty).
 * Alias for createSelection.
 * @param itemCount - Number of items in the list
 * @returns A new SelectionState at index 0 (or -1 if list is empty)
 */
export function resetSelection(itemCount: number): SelectionState {
  // Placeholder - will be implemented in GREEN phase
  throw new Error('Not implemented');
}
