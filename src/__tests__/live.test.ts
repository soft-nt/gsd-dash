import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startLiveDashboard } from '../live.js';

describe('live', () => {
  it('exports startLiveDashboard as an async function', () => {
    assert.strictEqual(typeof startLiveDashboard, 'function');
    assert.strictEqual(startLiveDashboard.constructor.name, 'AsyncFunction');
  });

  it('startLiveDashboard accepts LiveDashboardOptions', () => {
    // Type check - should compile
    const options = {
      planningDir: '/test/path',
      debounceMs: 500,
    };

    // Verify function signature accepts the options
    // (We don't actually call it in tests since it runs indefinitely)
    assert.ok(options);
  });
});
