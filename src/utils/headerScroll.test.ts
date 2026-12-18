import test from 'node:test';
import assert from 'node:assert/strict';
import { computeNextHeaderScrollState, HeaderScrollState } from './headerScroll';

test('keeps header visible near top of page regardless of scroll direction', () => {
  const initial: HeaderScrollState = { isHidden: false, lastScrollY: 0 };
  const nearTopDown = computeNextHeaderScrollState(initial, 60);
  assert.equal(nearTopDown.isHidden, false);
  assert.equal(nearTopDown.lastScrollY, 60);

  const negativeBounce = computeNextHeaderScrollState(nearTopDown, -20);
  assert.equal(negativeBounce.isHidden, false);
  assert.equal(negativeBounce.lastScrollY, 0);
});

test('hides header when scrolling down past threshold and reveals on scroll up', () => {
  let state: HeaderScrollState = { isHidden: false, lastScrollY: 0 };

  state = computeNextHeaderScrollState(state, 180);
  assert.equal(state.isHidden, true);
  assert.equal(state.lastScrollY, 180);

  // Small jitter under deltaThreshold does not toggle visibility
  const jittered = computeNextHeaderScrollState(state, 176);
  assert.equal(jittered.isHidden, true);
  assert.equal(jittered.lastScrollY, 180);

  // Scrolling up beyond deltaThreshold reveals header
  state = computeNextHeaderScrollState(jittered, 150);
  assert.equal(state.isHidden, false);
  assert.equal(state.lastScrollY, 150);

  // Slow incremental scroll down still triggers hide once cumulative delta >= threshold
  state = computeNextHeaderScrollState(state, 154);
  assert.equal(state.isHidden, false);
  state = computeNextHeaderScrollState(state, 160);
  assert.equal(state.isHidden, true);
});

test('forceVisible keeps header shown while mobile menu or overlay is open', () => {
  const hiddenState: HeaderScrollState = { isHidden: true, lastScrollY: 420 };
  const forced = computeNextHeaderScrollState(hiddenState, 520, { forceVisible: true });
  assert.equal(forced.isHidden, false);
  assert.equal(forced.lastScrollY, 520);
});
