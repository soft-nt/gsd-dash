#!/usr/bin/env node

import { startInteractive } from './tui/index.js';
import { resolve } from 'node:path';

async function main(): Promise<void> {
  const planningDir = resolve(process.cwd(), '.planning');

  // Interactive mode requires a TTY terminal
  if (!process.stdin.isTTY) {
    console.error('Error: gsd-dash requires a TTY terminal');
    console.error('Tip: Run this command directly in a terminal, not piped or redirected');
    process.exit(1);
  }

  try {
    await startInteractive(planningDir);
  } catch (error) {
    console.error('Error:', (error as Error).message);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Error:', (error as Error).message);
  process.exit(1);
});
