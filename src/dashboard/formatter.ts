/**
 * Terminal formatting utilities using ANSI escape codes.
 * All functions are pure - take strings/numbers, return formatted strings.
 */

const ESC = '\x1b[';
export const reset = `${ESC}0m`;

/**
 * ANSI Color and Style Helpers
 */

export function bold(text: string): string {
  return `${ESC}1m${text}${reset}`;
}

export function dim(text: string): string {
  return `${ESC}2m${text}${reset}`;
}

export function green(text: string): string {
  return `${ESC}32m${text}${reset}`;
}

export function yellow(text: string): string {
  return `${ESC}33m${text}${reset}`;
}

export function red(text: string): string {
  return `${ESC}31m${text}${reset}`;
}

export function cyan(text: string): string {
  return `${ESC}36m${text}${reset}`;
}

export function blue(text: string): string {
  return `${ESC}34m${text}${reset}`;
}

export function white(text: string): string {
  return `${ESC}37m${text}${reset}`;
}

/**
 * Progress Bar
 */

export function progressBar(percent: number, width: number = 30): string {
  // Clamp percent to 0-100 range
  const clamped = Math.max(0, Math.min(100, percent));

  // Calculate filled portion
  const filled = Math.round((clamped / 100) * width);
  const empty = width - filled;

  // Build bar
  const filledBar = '█'.repeat(filled);
  const emptyBar = '░'.repeat(empty);

  // Apply colors
  const coloredFilled = filled > 0 ? green(filledBar) : '';
  const coloredEmpty = empty > 0 ? dim(emptyBar) : '';

  // Format percentage
  const percentText = clamped === 100 ? bold(`${clamped}%`) : `${clamped}%`;

  return `[${coloredFilled}${coloredEmpty}] ${percentText}`;
}

/**
 * Section Header
 */

export function sectionHeader(title: string): string {
  const totalWidth = 50;
  const prefix = '━━ ';
  const suffix = ' ';

  // Calculate remaining space for trailing rule
  const usedWidth = prefix.length + title.length + suffix.length;
  const trailingWidth = Math.max(0, totalWidth - usedWidth);
  const trailingRule = '━'.repeat(trailingWidth);

  const header = `${prefix}${title}${suffix}${trailingRule}`;
  return bold(cyan(header));
}

/**
 * Status Badge
 */

export function statusBadge(status: string): string {
  const normalized = status.toLowerCase().replace(/[_\s]+/g, ' ').trim();

  if (normalized === 'complete') {
    return bold(green('[DONE]'));
  }

  if (normalized === 'in progress') {
    return bold(yellow('[IN PROGRESS]'));
  }

  if (normalized === 'not started') {
    return dim('[NOT STARTED]');
  }

  // Default: dim text of the status
  return dim(status);
}
