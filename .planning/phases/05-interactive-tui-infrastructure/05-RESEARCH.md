# Phase 5: Interactive TUI Infrastructure - Research

**Researched:** 2026-02-22
**Domain:** Node.js Terminal User Interfaces (TUI) with keyboard-driven navigation
**Confidence:** HIGH

## Summary

Building interactive terminal UIs in Node.js requires choosing between full TUI frameworks (Ink, blessed, terminal-kit) and raw stdin handling with Node.js built-ins. The project's current constraint-free architecture (zero runtime dependencies, TypeScript with ES modules, node:test) and lightweight v1.0 implementation suggests a minimalist approach.

**Key findings:** Ink (React-based) is the modern standard but introduces React as a dependency. Raw Node.js (readline.emitKeypressEvents + process.stdin in raw mode) provides zero-dependency keyboard handling suitable for simple navigation. Terminal-kit offers middle-ground with comprehensive features but adds 600+ commits of complexity. The choice depends on whether maintaining zero runtime dependencies is a hard constraint.

**Primary recommendation:** Start with raw Node.js stdin handling for basic navigation (arrow keys, enter, escape), refactor to Ink if view composition complexity grows beyond simple stack management.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js readline | Built-in | Keyboard event handling, line editing | Zero dependencies, official Node.js module, production-ready |
| Node.js TTY | Built-in | Raw mode terminal input | Required for character-by-character input capture |
| Node.js process.stdin | Built-in | Input stream management | Standard way to capture terminal input |

### Supporting (Optional Enhancement)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| ink | 6.8.0 | React-based TUI framework | If component composition becomes complex, need focus management |
| react | >=19.0.0 | UI framework (peer dep for Ink) | Required when using Ink |
| ink-select-input | Latest | Pre-built navigable list component | If using Ink and need standard list navigation |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Raw stdin | blessed | More widgets but unmaintained (204 open issues), complex API |
| Raw stdin | terminal-kit | Full-featured but heavyweight, 600+ tags, learning curve |
| Ink | Raw stdin | Zero dependencies but manual state/render management |

**Installation (if choosing Ink):**
```bash
npm install ink react
npm install --save-dev @types/react
```

**Installation (raw approach):**
```bash
# No installation needed - uses Node.js built-ins only
```

## Architecture Patterns

### Recommended Project Structure

```
src/
├── tui/                  # TUI infrastructure
│   ├── input.ts          # Keyboard input handler (keypress events)
│   ├── view-stack.ts     # Navigation history and view management
│   ├── renderer.ts       # Screen rendering (builds on existing dashboard/renderer.ts)
│   └── views/            # Individual view implementations
│       ├── dashboard.ts  # Main dashboard view (existing)
│       ├── plan-detail.ts
│       └── wave-detail.ts
├── dashboard/            # Existing rendering (becomes one view)
│   ├── renderer.ts       # Reuse for non-interactive mode
│   └── formatter.ts      # Reuse ANSI formatting
└── index.ts              # Entry point, mode selection
```

### Pattern 1: View Stack with History

**What:** Maintain a stack of view states to enable back navigation (escape/q returns to previous view)

**When to use:** Any drill-down interface where users need to return to parent views

**Example (TypeScript):**
```typescript
// Source: Elm Architecture pattern (transferable from bubbletea/ratatui)
interface View {
  readonly type: 'dashboard' | 'plan-detail' | 'wave-detail';
  readonly data: unknown; // view-specific state
}

interface ViewStack {
  readonly history: readonly View[];
  readonly current: View;
}

function push(stack: ViewStack, view: View): ViewStack {
  return {
    history: [...stack.history, stack.current],
    current: view,
  };
}

function pop(stack: ViewStack): ViewStack {
  const [newCurrent, ...rest] = [...stack.history].reverse();
  return {
    history: rest.reverse(),
    current: newCurrent ?? stack.current,
  };
}
```

### Pattern 2: Raw Keyboard Event Loop

**What:** Capture individual keystrokes using readline + raw mode, dispatch to current view

**When to use:** Simple navigation without complex component composition

**Example:**
```typescript
// Source: Node.js readline + TTY documentation
import readline from 'node:readline';
import process from 'node:process';

readline.emitKeypressEvents(process.stdin);
if (process.stdin.isTTY) {
  process.stdin.setRawMode(true);
}

interface KeyPress {
  name?: string;
  ctrl?: boolean;
  shift?: boolean;
}

process.stdin.on('keypress', (str: string, key: KeyPress) => {
  if (key.ctrl && key.name === 'c') {
    process.exit();
  }

  // Arrow key navigation
  if (key.name === 'up' || key.name === 'k') {
    // Handle up navigation
  }
  if (key.name === 'down' || key.name === 'j') {
    // Handle down navigation
  }
  if (key.name === 'return') {
    // Handle enter (drill down)
  }
  if (key.name === 'escape' || key.name === 'q') {
    // Handle back navigation
  }
});
```

### Pattern 3: Selection State Management

**What:** Track currently selected item in lists, update on arrow key press

**When to use:** Any list-based navigation (waves, plans, requirements)

**Example:**
```typescript
interface SelectionState {
  readonly items: readonly string[];
  readonly selectedIndex: number;
}

function moveSelection(state: SelectionState, direction: 'up' | 'down'): SelectionState {
  const delta = direction === 'up' ? -1 : 1;
  const newIndex = state.selectedIndex + delta;

  // Clamp to valid range
  const clampedIndex = Math.max(0, Math.min(state.items.length - 1, newIndex));

  return {
    ...state,
    selectedIndex: clampedIndex,
  };
}
```

### Pattern 4: Screen Buffer Management

**What:** Separate logical rendering from physical terminal updates to prevent flicker

**When to use:** Interactive mode with frequent re-renders

**Example:**
```typescript
// Preserve existing clear + render pattern from live.ts
function renderScreen(content: string): void {
  // Clear terminal (ANSI clear screen + cursor home)
  process.stdout.write('\x1Bc');

  // Write pre-rendered content
  console.log(content);
}
```

### Anti-Patterns to Avoid

- **Mixing file watching with keyboard input:** Don't try to watch files AND capture keypress events simultaneously - choose one mode (static TUI or auto-refresh). Interactive mode should disable file watching.

- **Rebuilding Ink/React from scratch:** Don't manually implement focus management, component trees, and re-render logic. If complexity reaches that point, use Ink.

- **Blocking event loop in raw mode:** Don't use synchronous operations while process.stdin is in raw mode - async only.

- **Forgetting to restore terminal state:** Always restore raw mode on exit or crashes will leave terminal unusable.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Complex component trees with focus | Custom focus manager | Ink + useFocus/useFocusManager | Focus state, tab cycling, nested focus scopes are subtle and bug-prone |
| Scrollable regions | Manual viewport clipping | Terminal-kit or Ink scrolling | Off-by-one errors, scroll position tracking, edge cases |
| Text wrapping | Manual string splitting | wrap-ansi or Ink <Text> wrap | Unicode width, ANSI escape preservation, terminal width detection |
| Multi-line text input | Character buffering | Existing libraries (enquirer, ink-text-input) | IME support, cursor positioning, line editing keybinds |

**Key insight:** Simple navigation (arrow keys + enter + escape) is handleable with raw stdin. Anything involving scrolling, focus management, or complex layout should use a framework.

## Common Pitfalls

### Pitfall 1: Terminal State Not Restored on Crash

**What goes wrong:** If raw mode is enabled and process crashes, terminal becomes unusable (no echo, no line editing).

**Why it happens:** Node.js doesn't automatically restore terminal state on uncaught exceptions or SIGTERM.

**How to avoid:**
```typescript
function cleanup() {
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false);
  }
  process.stdin.pause();
}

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
  console.error('Fatal error:', err);
  process.exit(1);
});
```

**Warning signs:** After Ctrl+C or error, shell prompt doesn't echo typed characters, terminal appears frozen.

### Pitfall 2: ANSI Escape Sequences in Raw Mode Break Cursor Positioning

**What goes wrong:** In raw mode, cursor positioning ANSI codes can conflict with terminal's internal state, causing visual artifacts.

**Why it happens:** Raw mode disables terminal's built-in processing, so escape sequences must be precisely calculated.

**How to avoid:** Use full terminal clear (`\x1Bc`) instead of cursor movement sequences. Alternatively, use screen buffer libraries (terminal-kit's screenBuffer) that handle cursor state.

**Warning signs:** Text appears in wrong locations, previous content not fully erased, cursor trails visible.

### Pitfall 3: Mixing Auto-Refresh File Watching with Interactive Input

**What goes wrong:** File watcher triggers re-renders while user is navigating, causing selected item to jump or input to be lost.

**Why it happens:** Two event sources (file changes, keyboard) compete for render scheduling.

**How to avoid:** Use mutually exclusive modes:
- `--once` flag: Single render, no watching, no input
- Default (v1.0): Auto-refresh watching, no keyboard input
- `--interactive` flag: Keyboard input, no file watching

**Warning signs:** Selected item index resets unexpectedly, navigation feels unresponsive, render timing conflicts.

### Pitfall 4: Unbounded View Stack Growth

**What goes wrong:** Memory leak if user drills down repeatedly without limit.

**Why it happens:** Each drill-down pushes to history array without bounds checking.

**How to avoid:** Limit stack depth (e.g., max 10 levels) or implement circular buffer for history.

**Warning signs:** Memory usage grows over time, stack traces show deeply nested view states.

### Pitfall 5: Input Lag with Synchronous Rendering

**What goes wrong:** Keypresses feel laggy or get dropped during slow renders.

**Why it happens:** Synchronous render blocks event loop from processing next keypress.

**How to avoid:** Render asynchronously, use debouncing for rapid navigation, or optimize render performance (v1.0 already fast).

**Warning signs:** Multiple arrow key presses only move selection once, input feels unresponsive.

## Code Examples

Verified patterns from official sources:

### Basic Keypress Handler Setup
```typescript
// Source: https://nodejs.org/api/readline.html#readlineemitkeypresseventsstream-interface
import readline from 'node:readline';
import process from 'node:process';

export function setupKeypressHandler(
  handler: (str: string, key: readline.Key) => void
): () => void {
  readline.emitKeypressEvents(process.stdin);

  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }

  process.stdin.on('keypress', handler);

  // Return cleanup function
  return () => {
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(false);
    }
    process.stdin.removeListener('keypress', handler);
    process.stdin.pause();
  };
}
```

### Ink useInput Hook Pattern
```typescript
// Source: https://github.com/vadimdemedes/ink (v6.8.0)
import { useInput } from 'ink';

function NavigableList({ items, onSelect }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useInput((input, key) => {
    // Arrow keys or vim keys
    if (key.upArrow || input === 'k') {
      setSelectedIndex(prev => Math.max(0, prev - 1));
    }
    if (key.downArrow || input === 'j') {
      setSelectedIndex(prev => Math.min(items.length - 1, prev + 1));
    }

    // Enter to select
    if (key.return) {
      onSelect(items[selectedIndex]);
    }

    // Escape or q to go back
    if (key.escape || input === 'q') {
      onSelect(null); // Signal back navigation
    }
  });

  return (
    <Box flexDirection="column">
      {items.map((item, index) => (
        <Text key={index} color={index === selectedIndex ? 'green' : undefined}>
          {index === selectedIndex ? '> ' : '  '}
          {item}
        </Text>
      ))}
    </Box>
  );
}
```

### Terminal-Kit Menu Example
```typescript
// Source: https://github.com/cronevel/terminal-kit (high-level.md)
import terminalKit from 'terminal-kit';
const term = terminalKit.terminal;

term.singleColumnMenu(['Option 1', 'Option 2', 'Option 3'], (error, response) => {
  term('\n').eraseLineAfter.green(
    "Selected: %s\n",
    response.selectedText
  );
  process.exit();
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| blessed (ncurses-like) | Ink (React-based) | ~2018-2019 | Declarative UI, component model, easier testing |
| Callback-based input | Promise/async-await | Node 8+ (2017) | Cleaner async flow, await in event handlers |
| Custom ANSI codes | chalk/ansi-styles | Modern Node.js | Cross-platform color support, auto-detection |
| Manual focus tracking | useFocus/useFocusManager hooks | Ink 3+ (2020) | Framework-managed focus state |
| Readline callback API | readline/promises | Node 17+ (2021) | Async/await for question/input |

**Deprecated/outdated:**
- **blessed:** Not actively maintained (204 open issues, last major update 2016), use Ink or terminal-kit instead
- **charm:** Unmaintained since 2014, superseded by ANSI libraries
- **node-ncurses:** Native bindings fragile, pure JS alternatives preferred

**Recent developments (2025-2026):**
- React 19 is current stable (Ink 6.8.0 requires >=19.0.0)
- Ink now uses Yoga 3.2.1 for layout (Flexbox engine)
- TypeScript 5.x with ES2022+ target is standard

## Open Questions

1. **Should interactive mode disable file watching entirely?**
   - What we know: v1.0 has excellent auto-refresh (300ms debounce, fs.watch)
   - What's unclear: Whether users want "live dashboard that I can navigate" or "static snapshot I interact with"
   - Recommendation: Start with static interactive mode (no watching), add live+interactive as Phase 6+ if users request it. Mixing both is complex (render scheduling conflicts).

2. **What's the maximum reasonable stack depth for drill-down?**
   - What we know: Dashboard → Wave → Plan → (future: Plan sections)
   - What's unclear: Whether users will navigate deeper or sideways
   - Recommendation: Implement unlimited stack, monitor in UAT. If abuse detected, add limit in Phase 6.

3. **Should we support mouse input?**
   - What we know: User mentioned lazygit/k9s (keyboard-first)
   - What's unclear: Whether mouse click would enhance UX
   - Recommendation: Keyboard-only for Phase 5. Mouse is complex (escape sequences vary by terminal), adds scope.

4. **Raw stdin vs Ink for MVP?**
   - What we know: v1.0 is zero runtime deps, raw stdin is ~100 LOC for basic nav
   - What's unclear: Whether view complexity will grow beyond simple stacks
   - Recommendation: Start raw stdin (preserves zero deps, TDD-friendly). If tests reveal complex state management issues, pivot to Ink in Phase 6. Document decision point in plan.

## Sources

### Primary (HIGH confidence)
- Node.js readline documentation - https://nodejs.org/api/readline.html (official docs, v22.x)
- Node.js TTY documentation - https://nodejs.org/api/tty.html (official docs, v22.x)
- Ink GitHub repository - https://github.com/vadimdemedes/ink (v6.8.0, official README)
- Ink package.json - dependencies and peer deps verified

### Secondary (MEDIUM confidence)
- Terminal-kit GitHub repository - https://github.com/cronvel/terminal-kit (feature documentation)
- Blessed GitHub repository - https://github.com/chjj/blessed (maintenance status verified by issue count)
- ink-select-input GitHub - https://github.com/vadimdemedes/ink-select-input (usage patterns)
- K9s GitHub repository - https://github.com/derailed/k9s (keyboard nav patterns, termdash reference)

### Tertiary (LOW confidence - architectural patterns only)
- Bubble Tea (Go) - https://github.com/charmbracelet/bubbletea (Elm Architecture pattern, not Node.js)
- Ratatui (Rust) - https://github.com/ratatui/ratatui (event loop pattern, not Node.js)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Official Node.js docs verified, Ink version confirmed, zero external deps feasible
- Architecture: HIGH - Patterns proven in Go/Rust TUIs, Node.js capabilities verified in official docs
- Pitfalls: MEDIUM - Based on common terminal programming issues, not all verified in Node.js context
- Code examples: HIGH - Sourced from official Node.js docs and Ink documentation

**Research date:** 2026-02-22
**Valid until:** 2026-03-24 (30 days - Node.js TUI ecosystem is stable, Ink releases infrequent)

**Key uncertainty:** Whether to maintain zero runtime dependencies (raw stdin) or adopt Ink (React dependency). Recommendation: prototype both in planning, measure test complexity, decide based on RED-GREEN-REFACTOR experience.
