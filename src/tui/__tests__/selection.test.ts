import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createSelection, moveUp, moveDown, resetSelection } from '../selection.js';

describe('createSelection', () => {
  it('creates selection at index 0 for non-empty list', () => {
    const selection = createSelection(5);

    assert.equal(selection.itemCount, 5);
    assert.equal(selection.selectedIndex, 0);
  });

  it('creates selection at index -1 for empty list', () => {
    const selection = createSelection(0);

    assert.equal(selection.itemCount, 0);
    assert.equal(selection.selectedIndex, -1);
  });

  it('creates selection for single-item list', () => {
    const selection = createSelection(1);

    assert.equal(selection.itemCount, 1);
    assert.equal(selection.selectedIndex, 0);
  });
});

describe('moveDown', () => {
  it('increments selectedIndex when not at bottom', () => {
    const selection = createSelection(5);
    const moved = moveDown(selection);

    assert.equal(moved.selectedIndex, 1);
    assert.equal(moved.itemCount, 5);
  });

  it('clamps at bottom (does not exceed itemCount - 1)', () => {
    const selection = { itemCount: 5, selectedIndex: 4 };
    const moved = moveDown(selection);

    assert.equal(moved.selectedIndex, 4);
    assert.equal(moved.itemCount, 5);
  });

  it('preserves immutability (does not modify original)', () => {
    const selection = createSelection(5);
    const moved = moveDown(selection);

    // Original unchanged
    assert.equal(selection.selectedIndex, 0);

    // New state updated
    assert.equal(moved.selectedIndex, 1);
  });

  it('handles empty list gracefully', () => {
    const selection = createSelection(0);
    const moved = moveDown(selection);

    assert.equal(moved.selectedIndex, -1);
    assert.equal(moved.itemCount, 0);
  });

  it('supports multiple sequential moves', () => {
    const s1 = createSelection(5);
    const s2 = moveDown(s1);
    const s3 = moveDown(s2);
    const s4 = moveDown(s3);

    assert.equal(s4.selectedIndex, 3);
  });
});

describe('moveUp', () => {
  it('decrements selectedIndex when not at top', () => {
    const selection = { itemCount: 5, selectedIndex: 2 };
    const moved = moveUp(selection);

    assert.equal(moved.selectedIndex, 1);
    assert.equal(moved.itemCount, 5);
  });

  it('clamps at top (does not go below 0)', () => {
    const selection = createSelection(5);
    const moved = moveUp(selection);

    assert.equal(moved.selectedIndex, 0);
    assert.equal(moved.itemCount, 5);
  });

  it('preserves immutability (does not modify original)', () => {
    const selection = { itemCount: 5, selectedIndex: 2 };
    const moved = moveUp(selection);

    // Original unchanged
    assert.equal(selection.selectedIndex, 2);

    // New state updated
    assert.equal(moved.selectedIndex, 1);
  });

  it('handles empty list gracefully', () => {
    const selection = createSelection(0);
    const moved = moveUp(selection);

    assert.equal(moved.selectedIndex, -1);
    assert.equal(moved.itemCount, 0);
  });

  it('supports multiple sequential moves', () => {
    const s1 = { itemCount: 5, selectedIndex: 4 };
    const s2 = moveUp(s1);
    const s3 = moveUp(s2);
    const s4 = moveUp(s3);

    assert.equal(s4.selectedIndex, 1);
  });
});

describe('moveUp and moveDown together', () => {
  it('can navigate through entire list', () => {
    let selection = createSelection(3);

    // Start at 0
    assert.equal(selection.selectedIndex, 0);

    // Move down to 1
    selection = moveDown(selection);
    assert.equal(selection.selectedIndex, 1);

    // Move down to 2
    selection = moveDown(selection);
    assert.equal(selection.selectedIndex, 2);

    // Try to move down (clamped at 2)
    selection = moveDown(selection);
    assert.equal(selection.selectedIndex, 2);

    // Move up to 1
    selection = moveUp(selection);
    assert.equal(selection.selectedIndex, 1);

    // Move up to 0
    selection = moveUp(selection);
    assert.equal(selection.selectedIndex, 0);

    // Try to move up (clamped at 0)
    selection = moveUp(selection);
    assert.equal(selection.selectedIndex, 0);
  });
});

describe('resetSelection', () => {
  it('resets selection to index 0 for non-empty list', () => {
    const selection = { itemCount: 10, selectedIndex: 5 };
    const reset = resetSelection(10);

    assert.equal(reset.itemCount, 10);
    assert.equal(reset.selectedIndex, 0);
  });

  it('resets to index -1 for empty list', () => {
    const reset = resetSelection(0);

    assert.equal(reset.itemCount, 0);
    assert.equal(reset.selectedIndex, -1);
  });

  it('is equivalent to createSelection', () => {
    const created = createSelection(7);
    const reset = resetSelection(7);

    assert.deepEqual(reset, created);
  });
});
