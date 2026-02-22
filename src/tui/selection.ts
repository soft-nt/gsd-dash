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
  return {
    itemCount,
    selectedIndex: itemCount === 0 ? -1 : 0
  };
}

/**
 * Move selection up (decrement index), clamped at 0.
 * @param state - Current selection state
 * @returns A new SelectionState with index decremented
 */
export function moveUp(state: SelectionState): SelectionState {
  if (state.itemCount === 0) {
    return state;
  }

  return {
    itemCount: state.itemCount,
    selectedIndex: Math.max(0, state.selectedIndex - 1)
  };
}

/**
 * Move selection down (increment index), clamped at itemCount - 1.
 * @param state - Current selection state
 * @returns A new SelectionState with index incremented
 */
export function moveDown(state: SelectionState): SelectionState {
  if (state.itemCount === 0) {
    return state;
  }

  return {
    itemCount: state.itemCount,
    selectedIndex: Math.min(state.itemCount - 1, state.selectedIndex + 1)
  };
}

/**
 * Reset selection to top of list (index 0 or -1 if empty).
 * Alias for createSelection.
 * @param itemCount - Number of items in the list
 * @returns A new SelectionState at index 0 (or -1 if list is empty)
 */
export function resetSelection(itemCount: number): SelectionState {
  return createSelection(itemCount);
}
