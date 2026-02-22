/**
 * Tests for keyboard input handler.
 * Focuses on pure parseKey function - side-effectful setup/cleanup tested via integration.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseKey, type KeyInfo } from '../input.js';

describe('parseKey', () => {
  describe('arrow keys', () => {
    it('maps up arrow to "up"', () => {
      const result = parseKey('', { name: 'up' });
      assert.equal(result, 'up');
    });

    it('maps down arrow to "down"', () => {
      const result = parseKey('', { name: 'down' });
      assert.equal(result, 'down');
    });

    it('maps left arrow to "back"', () => {
      const result = parseKey('', { name: 'left' });
      assert.equal(result, 'back');
    });

    it('maps right arrow to "enter"', () => {
      const result = parseKey('', { name: 'right' });
      assert.equal(result, 'enter');
    });
  });

  describe('vim navigation (hjkl)', () => {
    it('maps k to "up"', () => {
      const result = parseKey('k', { name: 'k' });
      assert.equal(result, 'up');
    });

    it('maps j to "down"', () => {
      const result = parseKey('j', { name: 'j' });
      assert.equal(result, 'down');
    });

    it('maps h to "back"', () => {
      const result = parseKey('h', { name: 'h' });
      assert.equal(result, 'back');
    });

    it('maps l to "enter"', () => {
      const result = parseKey('l', { name: 'l' });
      assert.equal(result, 'enter');
    });
  });

  describe('special keys', () => {
    it('maps return/enter to "enter"', () => {
      const result = parseKey('', { name: 'return' });
      assert.equal(result, 'enter');
    });

    it('maps escape to "back"', () => {
      const result = parseKey('', { name: 'escape' });
      assert.equal(result, 'back');
    });

    it('maps q to "quit"', () => {
      const result = parseKey('q', { name: 'q' });
      assert.equal(result, 'quit');
    });
  });

  describe('ctrl combinations', () => {
    it('maps Ctrl+C to "quit"', () => {
      const result = parseKey('', { name: 'c', ctrl: true });
      assert.equal(result, 'quit');
    });

    it('prioritizes ctrl+c over regular character', () => {
      // Even if 'c' is passed as str, ctrl flag should take priority
      const result = parseKey('c', { name: 'c', ctrl: true });
      assert.equal(result, 'quit');
    });
  });

  describe('unknown keys', () => {
    it('maps unmapped characters to "unknown"', () => {
      const result = parseKey('x', { name: 'x' });
      assert.equal(result, 'unknown');
    });

    it('maps unmapped special keys to "unknown"', () => {
      const result = parseKey('', { name: 'pageup' });
      assert.equal(result, 'unknown');
    });

    it('handles uppercase letters as unknown', () => {
      const result = parseKey('K', { name: 'K' });
      assert.equal(result, 'unknown');
    });
  });

  describe('edge cases', () => {
    it('handles undefined str and key', () => {
      const result = parseKey(undefined, undefined);
      assert.equal(result, 'unknown');
    });

    it('handles undefined str with valid key', () => {
      const result = parseKey(undefined, { name: 'k' });
      assert.equal(result, 'up');
    });

    it('handles undefined key with valid str', () => {
      const result = parseKey('k', undefined);
      assert.equal(result, 'unknown');
    });

    it('handles empty key name', () => {
      const result = parseKey('k', { name: '' });
      assert.equal(result, 'unknown');
    });

    it('handles null-like key object', () => {
      const result = parseKey('k', {} as KeyInfo);
      assert.equal(result, 'unknown');
    });
  });
});
