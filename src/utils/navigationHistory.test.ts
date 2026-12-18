import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pushNavHistory,
  canNavigateBack,
  computeBackNavigation,
  type NavEntry,
} from './navigationHistory';

test('pushNavHistory avoids duplicate consecutive entries', () => {
  const start: NavEntry[] = [{ section: 'inicio', itemId: null }];
  const same = pushNavHistory(start, { section: 'inicio', itemId: null });
  assert.equal(same.length, 1);

  const next = pushNavHistory(same, { section: 'multimedia', itemId: null });
  assert.equal(next.length, 2);
  assert.deepEqual(next[1], { section: 'multimedia', itemId: null });
});

test('canNavigateBack returns false only at clean root inicio', () => {
  assert.equal(
    canNavigateBack([{ section: 'inicio', itemId: null }], { section: 'inicio', itemId: null }),
    false
  );
  assert.equal(
    canNavigateBack([{ section: 'inicio', itemId: null }], { section: 'inicio', itemId: 'p1' }),
    true
  );
  assert.equal(
    canNavigateBack([{ section: 'sobre', itemId: null }], { section: 'sobre', itemId: null }),
    true
  );
});

test('computeBackNavigation pops history stack or falls back cleanly to inicio', () => {
  const stack: NavEntry[] = [
    { section: 'inicio', itemId: null },
    { section: 'portfolio', itemId: null },
    { section: 'multimedia', itemId: 'm1' },
  ];

  const step1 = computeBackNavigation(stack, stack[2]);
  assert.deepEqual(step1.target, { section: 'portfolio', itemId: null });
  assert.equal(step1.nextHistory.length, 2);

  const directTab: NavEntry[] = [{ section: 'sobre', itemId: null }];
  const stepDirect = computeBackNavigation(directTab, directTab[0]);
  assert.deepEqual(stepDirect.target, { section: 'inicio', itemId: null });
  assert.equal(stepDirect.nextHistory.length, 1);
});
