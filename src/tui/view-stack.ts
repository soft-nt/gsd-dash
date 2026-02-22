/**
 * Pure state management functions for TUI view navigation.
 * All functions are pure and return new objects (immutable pattern).
 */

import type { View, ViewStack, ViewType } from './types.js';

/**
 * Create a new view stack with a single root view.
 * @param viewType - The type of the root view
 * @param data - Optional data payload for the view
 * @returns A new ViewStack with the specified root view
 */
export function createStack(viewType: ViewType, data?: unknown): ViewStack {
  return {
    history: [],
    current: { type: viewType, data }
  };
}

/**
 * Push a new view onto the stack, making it current.
 * The previous current view is added to history.
 * @param stack - The current view stack
 * @param view - The new view to display
 * @returns A new ViewStack with the view pushed
 */
export function push(stack: ViewStack, view: View): ViewStack {
  return {
    history: [...stack.history, stack.current],
    current: view
  };
}

/**
 * Pop the current view and restore the previous view from history.
 * If history is empty (at root), returns the stack unchanged.
 * @param stack - The current view stack
 * @returns A new ViewStack with the previous view restored
 */
export function pop(stack: ViewStack): ViewStack {
  if (stack.history.length === 0) {
    return stack;
  }

  const newHistory = stack.history.slice(0, -1);
  const previousView = stack.history[stack.history.length - 1];

  return {
    history: newHistory,
    current: previousView
  };
}

/**
 * Get the current view from the stack.
 * @param stack - The view stack
 * @returns The current view
 */
export function current(stack: ViewStack): View {
  return stack.current;
}
