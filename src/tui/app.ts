/**
 * TUI application loop: wires input, state, and rendering together.
 * This is the stateful shell around pure functions.
 */

import { loadDashboardData } from '../dashboard/data-loader.js';
import type { DashboardData } from '../dashboard/types.js';
import { createStack, push, pop } from './view-stack.js';
import { createSelection, moveUp, moveDown } from './selection.js';
import { setupInput, cleanupInput } from './input.js';
import type { ViewStack, SelectionState, KeyAction, View } from './types.js';
import {
  renderInteractiveDashboard,
  extractNavigableItems,
  extractPlanItemsForPhase,
  renderPhaseDetailView,
} from './views/dashboard-view.js';
import { dim } from '../dashboard/formatter.js';

/**
 * Starts the interactive TUI mode.
 * Loads dashboard data, sets up input handlers, and manages the render loop.
 * @param planningDir - Path to the .planning directory
 */
export async function startInteractive(planningDir: string): Promise<void> {
  // Load initial data
  let data: DashboardData;
  try {
    data = await loadDashboardData(planningDir);
  } catch (error) {
    console.error('Error loading dashboard data:', (error as Error).message);
    process.exit(1);
  }

  // Extract navigable items to determine initial selection count
  let navigableItems = extractNavigableItems(data);

  // Initialize state
  let viewStack: ViewStack = createStack('dashboard');
  let selection: SelectionState = createSelection(navigableItems.length);

  // Helper to get current navigable items based on view
  const getCurrentNavigableItems = (): typeof navigableItems => {
    const currentView = viewStack.current;
    switch (currentView.type) {
      case 'dashboard':
        return extractNavigableItems(data);

      case 'phase-detail': {
        const phaseNumber = (currentView.data as { phaseNumber?: number })?.phaseNumber;
        if (phaseNumber) {
          return extractPlanItemsForPhase(data, phaseNumber);
        }
        return [];
      }

      default:
        return [];
    }
  };

  // Render function: clears terminal and renders current view
  const render = () => {
    // Clear terminal using full reset escape sequence
    process.stdout.write('\x1Bc');

    const currentView = viewStack.current;

    let output: string;
    switch (currentView.type) {
      case 'dashboard':
        output = renderInteractiveDashboard(data, selection);
        break;

      case 'phase-detail': {
        const phaseNumber = (currentView.data as { phaseNumber?: number })?.phaseNumber;
        if (phaseNumber) {
          output = renderPhaseDetailView(data, phaseNumber, selection);
        } else {
          output = 'Invalid phase';
        }
        break;
      }

      default:
        output = 'Unknown view type';
    }

    process.stdout.write(output);
  };

  // Action handler: processes keyboard actions and updates state
  const handleAction = (action: KeyAction) => {
    // Update navigable items based on current view
    navigableItems = getCurrentNavigableItems();

    switch (action) {
      case 'up':
        selection = moveUp(selection);
        render();
        break;

      case 'down':
        selection = moveDown(selection);
        render();
        break;

      case 'enter': {
        // Get selected item and drill down if it's a phase
        if (selection.selectedIndex >= 0 && selection.selectedIndex < navigableItems.length) {
          const selectedItem = navigableItems[selection.selectedIndex];

          // Only allow drilling down into phases (plans are the final level)
          if (selectedItem.type === 'phase') {
            const detailView: View = {
              type: 'phase-detail',
              data: { phaseNumber: selectedItem.metadata?.phaseNumber },
            };

            viewStack = push(viewStack, detailView);

            // Update navigable items for the new view and reset selection
            navigableItems = getCurrentNavigableItems();
            selection = createSelection(navigableItems.length);

            render();
          }
          // Ignore Enter on plans and waves (they are the final navigation level)
        }
        break;
      }

      case 'back':
        // Pop view stack if not at root
        if (viewStack.history.length > 0) {
          viewStack = pop(viewStack);

          // Update navigable items for the restored view and reset selection
          navigableItems = getCurrentNavigableItems();
          selection = createSelection(navigableItems.length);

          render();
        }
        break;

      case 'quit':
        // Cleanup and exit
        cleanupInput();
        process.stdout.write('\x1Bc'); // Clear terminal before exit
        process.exit(0);
        break;

      case 'unknown':
        // Ignore unknown keys (no re-render)
        break;
    }
  };

  // Set up keyboard input
  setupInput(handleAction);

  // Initial render
  render();
}

