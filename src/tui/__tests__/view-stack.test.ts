import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createStack, push, pop, current } from '../view-stack.js';
import type { ViewStack } from '../types.js';

describe('createStack', () => {
  it('creates a stack with a single root view and no history', () => {
    const stack = createStack('dashboard');

    assert.equal(stack.current.type, 'dashboard');
    assert.equal(stack.current.data, undefined);
    assert.equal(stack.history.length, 0);
  });

  it('creates a stack with view type and data', () => {
    const stack = createStack('plan-detail', { planId: '05-01' });

    assert.equal(stack.current.type, 'plan-detail');
    assert.deepEqual(stack.current.data, { planId: '05-01' });
    assert.equal(stack.history.length, 0);
  });
});

describe('push', () => {
  it('adds a new view as current and moves old current to history', () => {
    const stack = createStack('dashboard');
    const newStack = push(stack, { type: 'phase-detail', data: { phaseId: '05' } });

    assert.equal(newStack.current.type, 'phase-detail');
    assert.deepEqual(newStack.current.data, { phaseId: '05' });
    assert.equal(newStack.history.length, 1);
    assert.equal(newStack.history[0].type, 'dashboard');
  });

  it('preserves immutability (does not modify original stack)', () => {
    const stack = createStack('dashboard');
    const newStack = push(stack, { type: 'phase-detail', data: { phaseId: '05' } });

    // Original stack unchanged
    assert.equal(stack.current.type, 'dashboard');
    assert.equal(stack.history.length, 0);

    // New stack has changes
    assert.equal(newStack.current.type, 'phase-detail');
    assert.equal(newStack.history.length, 1);
  });

  it('supports multi-level navigation', () => {
    const stack1 = createStack('dashboard');
    const stack2 = push(stack1, { type: 'phase-detail', data: { phaseId: '05' } });
    const stack3 = push(stack2, { type: 'plan-detail', data: { planId: '05-01' } });

    assert.equal(stack3.current.type, 'plan-detail');
    assert.equal(stack3.history.length, 2);
    assert.equal(stack3.history[0].type, 'dashboard');
    assert.equal(stack3.history[1].type, 'phase-detail');
  });
});

describe('pop', () => {
  it('restores previous view from history as current', () => {
    const stack1 = createStack('dashboard');
    const stack2 = push(stack1, { type: 'phase-detail', data: { phaseId: '05' } });
    const stack3 = pop(stack2);

    assert.equal(stack3.current.type, 'dashboard');
    assert.equal(stack3.history.length, 0);
  });

  it('returns unchanged stack when history is empty (at root)', () => {
    const stack = createStack('dashboard');
    const popped = pop(stack);

    assert.equal(popped.current.type, 'dashboard');
    assert.equal(popped.history.length, 0);
    assert.deepEqual(popped, stack);
  });

  it('preserves immutability (does not modify original stack)', () => {
    const stack1 = createStack('dashboard');
    const stack2 = push(stack1, { type: 'phase-detail', data: { phaseId: '05' } });
    const stack3 = pop(stack2);

    // Original stack unchanged
    assert.equal(stack2.current.type, 'phase-detail');
    assert.equal(stack2.history.length, 1);

    // New stack has changes
    assert.equal(stack3.current.type, 'dashboard');
    assert.equal(stack3.history.length, 0);
  });

  it('supports multi-level pop', () => {
    const stack1 = createStack('dashboard');
    const stack2 = push(stack1, { type: 'phase-detail', data: { phaseId: '05' } });
    const stack3 = push(stack2, { type: 'plan-detail', data: { planId: '05-01' } });

    const afterFirstPop = pop(stack3);
    assert.equal(afterFirstPop.current.type, 'phase-detail');
    assert.equal(afterFirstPop.history.length, 1);

    const afterSecondPop = pop(afterFirstPop);
    assert.equal(afterSecondPop.current.type, 'dashboard');
    assert.equal(afterSecondPop.history.length, 0);

    const afterThirdPop = pop(afterSecondPop);
    assert.equal(afterThirdPop.current.type, 'dashboard');
    assert.equal(afterThirdPop.history.length, 0);
  });
});

describe('current', () => {
  it('returns the current view', () => {
    const stack = createStack('dashboard');
    const view = current(stack);

    assert.equal(view.type, 'dashboard');
    assert.equal(view.data, undefined);
  });

  it('returns updated current after push', () => {
    const stack1 = createStack('dashboard');
    const stack2 = push(stack1, { type: 'phase-detail', data: { phaseId: '05' } });
    const view = current(stack2);

    assert.equal(view.type, 'phase-detail');
    assert.deepEqual(view.data, { phaseId: '05' });
  });
});
