/**
 * TUI navigation and interaction type definitions.
 * These types support immutable state management for keyboard-driven navigation.
 */

/** Valid view types for TUI navigation */
export type ViewType = 'dashboard' | 'phase-detail' | 'plan-detail' | 'wave-detail';

/** A view represents a single screen/panel in the TUI */
export interface View {
  readonly type: ViewType;
  readonly data?: unknown;
}

/** ViewStack tracks navigation history (breadcrumb trail) */
export interface ViewStack {
  readonly history: readonly View[];  // Stack of previous views
  readonly current: View;             // Currently displayed view
}

/** Selection state for list navigation */
export interface SelectionState {
  readonly itemCount: number;
  readonly selectedIndex: number;
}

/** Keyboard actions mapped from raw key input */
export type KeyAction = 'up' | 'down' | 'enter' | 'back' | 'quit' | 'unknown';
