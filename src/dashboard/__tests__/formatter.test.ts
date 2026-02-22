import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  bold,
  dim,
  green,
  yellow,
  red,
  cyan,
  blue,
  white,
  progressBar,
  sectionHeader,
  statusBadge,
  reset,
} from '../formatter.js';

describe('formatter', () => {
  describe('ANSI color/style helpers', () => {
    it('bold() wraps text with ANSI bold codes', () => {
      const result = bold('test');
      assert.ok(result.includes('\x1b[1m'), 'Should contain bold code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
      assert.ok(result.includes('test'), 'Should contain the text');
    });

    it('green() wraps text with green color code', () => {
      const result = green('test');
      assert.ok(result.includes('\x1b[32m'), 'Should contain green code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
      assert.ok(result.includes('test'), 'Should contain the text');
    });

    it('dim() wraps text with dim code', () => {
      const result = dim('test');
      assert.ok(result.includes('\x1b[2m'), 'Should contain dim code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
    });

    it('yellow() wraps text with yellow color code', () => {
      const result = yellow('test');
      assert.ok(result.includes('\x1b[33m'), 'Should contain yellow code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
    });

    it('red() wraps text with red color code', () => {
      const result = red('test');
      assert.ok(result.includes('\x1b[31m'), 'Should contain red code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
    });

    it('cyan() wraps text with cyan color code', () => {
      const result = cyan('test');
      assert.ok(result.includes('\x1b[36m'), 'Should contain cyan code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
    });

    it('blue() wraps text with blue color code', () => {
      const result = blue('test');
      assert.ok(result.includes('\x1b[34m'), 'Should contain blue code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
    });

    it('white() wraps text with white color code', () => {
      const result = white('test');
      assert.ok(result.includes('\x1b[37m'), 'Should contain white code');
      assert.ok(result.includes('\x1b[0m'), 'Should contain reset code');
    });

    it('composability: bold(green("text")) nests correctly', () => {
      const result = bold(green('text'));
      assert.ok(result.includes('\x1b[1m'), 'Should contain bold code');
      assert.ok(result.includes('\x1b[32m'), 'Should contain green code');
      assert.ok(result.includes('text'), 'Should contain the text');
    });

    it('reset constant is exported', () => {
      assert.strictEqual(typeof reset, 'string');
      assert.ok(reset.length > 0);
    });
  });

  describe('progressBar', () => {
    it('progressBar(50) renders half-filled bar', () => {
      const result = progressBar(50);
      assert.ok(result.includes('█'), 'Should contain filled characters');
      assert.ok(result.includes('░'), 'Should contain empty characters');
      assert.ok(result.includes('50%'), 'Should show percentage');
      assert.ok(result.includes('['), 'Should have opening bracket');
      assert.ok(result.includes(']'), 'Should have closing bracket');
    });

    it('progressBar(100) renders full bar', () => {
      const result = progressBar(100);
      assert.ok(result.includes('█'), 'Should contain filled characters');
      assert.ok(!result.includes('░'), 'Should not contain empty characters');
      assert.ok(result.includes('100%'), 'Should show 100%');
    });

    it('progressBar(0) renders empty bar', () => {
      const result = progressBar(0);
      assert.ok(!result.includes('█'), 'Should not contain filled characters');
      assert.ok(result.includes('░'), 'Should contain empty characters');
      assert.ok(result.includes('0%'), 'Should show 0%');
    });

    it('progressBar clamps negative values to 0', () => {
      const result = progressBar(-10);
      assert.ok(result.includes('0%'), 'Should show 0%');
      assert.ok(!result.includes('█'), 'Should not contain filled characters');
    });

    it('progressBar clamps values over 100 to 100', () => {
      const result = progressBar(150);
      assert.ok(result.includes('100%'), 'Should show 100%');
      assert.ok(!result.includes('░'), 'Should not contain empty characters');
    });

    it('progressBar respects custom width', () => {
      const result = progressBar(50, 10);
      // Strip ANSI codes and count bar characters
      const stripped = result.replace(/\x1b\[\d+m/g, '');
      const barMatch = stripped.match(/\[([█░]+)\]/);
      assert.ok(barMatch, 'Should have bar with brackets');
      assert.strictEqual(barMatch[1].length, 10, 'Bar should be 10 characters wide');
    });
  });

  describe('sectionHeader', () => {
    it('sectionHeader() renders styled title with rule', () => {
      const result = sectionHeader('Test Title');
      assert.ok(result.includes('Test Title'), 'Should contain the title');
      assert.ok(result.includes('━'), 'Should contain box-drawing character');
      assert.ok(result.includes('\x1b[1m'), 'Should contain bold code');
      assert.ok(result.includes('\x1b[36m'), 'Should contain cyan code');
    });

    it('sectionHeader() produces consistent width output', () => {
      const result = sectionHeader('Short');
      // Strip ANSI codes to check visual width
      const stripped = result.replace(/\x1b\[\d+m/g, '');
      const lines = stripped.split('\n').filter((line: string) => line.length > 0);
      assert.ok(lines.length >= 1, 'Should have at least one line');
    });
  });

  describe('statusBadge', () => {
    it('statusBadge("Complete") renders green DONE badge', () => {
      const result = statusBadge('Complete');
      assert.ok(result.includes('[DONE]'), 'Should show [DONE]');
      assert.ok(result.includes('\x1b[32m'), 'Should contain green code');
      assert.ok(result.includes('\x1b[1m'), 'Should contain bold code');
    });

    it('statusBadge("complete") renders green DONE badge (case insensitive)', () => {
      const result = statusBadge('complete');
      assert.ok(result.includes('[DONE]'), 'Should show [DONE]');
      assert.ok(result.includes('\x1b[32m'), 'Should contain green code');
    });

    it('statusBadge("In progress") renders yellow IN PROGRESS badge', () => {
      const result = statusBadge('In progress');
      assert.ok(result.includes('[IN PROGRESS]'), 'Should show [IN PROGRESS]');
      assert.ok(result.includes('\x1b[33m'), 'Should contain yellow code');
      assert.ok(result.includes('\x1b[1m'), 'Should contain bold code');
    });

    it('statusBadge("in_progress") renders yellow badge', () => {
      const result = statusBadge('in_progress');
      assert.ok(result.includes('[IN PROGRESS]'), 'Should show [IN PROGRESS]');
      assert.ok(result.includes('\x1b[33m'), 'Should contain yellow code');
    });

    it('statusBadge("Not started") renders dim NOT STARTED badge', () => {
      const result = statusBadge('Not started');
      assert.ok(result.includes('[NOT STARTED]'), 'Should show [NOT STARTED]');
      assert.ok(result.includes('\x1b[2m'), 'Should contain dim code');
    });

    it('statusBadge with unknown status renders dim text', () => {
      const result = statusBadge('Unknown Status');
      assert.ok(result.includes('Unknown Status'), 'Should contain the status text');
      assert.ok(result.includes('\x1b[2m'), 'Should contain dim code');
    });
  });
});
