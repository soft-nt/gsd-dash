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
import { renderInteractiveDashboard, extractNavigableItems } from './views/dashboard-view.js';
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
  const navigableItems = extractNavigableItems(data);

  // Initialize state
  let viewStack: ViewStack = createStack('dashboard');
  let selection: SelectionState = createSelection(navigableItems.length);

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

      case 'phase-detail':
      case 'plan-detail':
      case 'wave-detail':
        // Placeholder for Phase 6 - detail views coming later
        const viewType = currentView.type.replace('-detail', '');
        const itemId = (currentView.data as { id?: string })?.id || 'unknown';
        output = renderPlaceholderDetail(viewType, itemId);
        break;

      default:
        output = 'Unknown view type';
    }

    process.stdout.write(output);
  };

  // Action handler: processes keyboard actions and updates state
  const handleAction = (action: KeyAction) => {
    switch (action) {
      case 'up':
        selection = moveUp(selection);
        render();
        break;

      case 'down':
        selection = moveDown(selection);
        render();
        break;

      case 'enter':
        // Get selected item and push detail view
        if (selection.selectedIndex >= 0 && selection.selectedIndex < navigableItems.length) {
          const selectedItem = navigableItems[selection.selectedIndex];

          // Push plan detail view
          const detailView: View = {
            type: 'plan-detail',
            data: { id: selectedItem.id },
          };

          viewStack = push(viewStack, detailView);

          // Reset selection for new view (detail views have no selectable items yet)
          selection = createSelection(0);

          render();
        }
        break;

      case 'back':
        // Pop view stack if not at root
        if (viewStack.history.length > 0) {
          viewStack = pop(viewStack);

          // Restore selection for dashboard view
          if (viewStack.current.type === 'dashboard') {
            selection = createSelection(navigableItems.length);
          }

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

/**
 * Renders a placeholder detail view.
 * Detail views will be implemented in Phase 6.
 */
function renderPlaceholderDetail(viewType: string, itemId: string): string {
  const lines: string[] = [];

  lines.push('');
  lines.push('');
  lines.push(`  ${viewType.toUpperCase()} DETAIL VIEW`);
  lines.push('');
  lines.push(`  ID: ${itemId}`);
  lines.push('');
  lines.push(`  ${dim('(Detail views coming in Phase 6)')}`);
  lines.push('');
  lines.push('');
  lines.push(`  ${dim('[esc] back  [q] quit')}`);

  return lines.join('\n');
}
