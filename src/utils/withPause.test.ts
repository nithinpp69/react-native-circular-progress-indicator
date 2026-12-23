import type { SharedValue } from 'react-native-reanimated';

import { withPause } from './withPause';

type Inner = {
  current: number;
  onStart: jest.Mock;
  onFrame: jest.Mock;
  callback?: jest.Mock;
};

// A fake inner animation that moves 1 unit per ms from its start value and
// finishes at 100.
const makeInner = (withCallback = true): Inner => {
  const inner: Inner = {
    current: 0,
    onStart: jest.fn((anim: Inner, value: number) => {
      anim.current = value;
    }),
    onFrame: jest.fn((anim: Inner, now: number) => {
      anim.current = Math.min(100, now);
      return anim.current >= 100;
    }),
  };
  if (withCallback) {
    inner.callback = jest.fn();
  }
  return inner;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Built = any;

const paused = (value: boolean) => ({ value }) as SharedValue<boolean>;

describe('withPause', () => {
  it('delegates to the inner animation while playing', () => {
    const inner = makeInner();
    const anim: Built = withPause(inner, paused(false));
    anim.onStart(anim, 10, 0, null);
    expect(inner.onStart).toHaveBeenCalledWith(inner, 10, 0, null);
    expect(anim.current).toBe(10);

    expect(anim.onFrame(anim, 40)).toBe(false);
    expect(anim.current).toBe(40);
    expect(anim.onFrame(anim, 100)).toBe(true);
    expect(anim.current).toBe(100);
  });

  it('accepts an animation factory', () => {
    const inner = makeInner();
    const anim: Built = withPause(() => inner, paused(false));
    anim.onStart(anim, 5, 0, null);
    expect(anim.current).toBe(5);
    anim.onFrame(anim, 30);
    expect(anim.current).toBe(30);
  });

  it('holds position while paused and resumes without jumping', () => {
    const inner = makeInner();
    const isPaused = paused(false);
    const anim: Built = withPause(inner, isPaused);
    anim.onStart(anim, 0, 0, null);
    anim.onFrame(anim, 20);
    expect(anim.current).toBe(20);

    isPaused.value = true;
    expect(anim.onFrame(anim, 50)).toBe(false);
    expect(anim.onFrame(anim, 80)).toBe(false);
    expect(anim.current).toBe(20);

    // Resuming continues from the paused position, not from wall time.
    isPaused.value = false;
    anim.onFrame(anim, 90);
    expect(anim.current).toBeLessThan(80);
  });

  it('starts from the animated-from value when it starts paused', () => {
    const inner = makeInner();
    inner.onStart.mockImplementation(() => {}); // leaves current untouched
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (inner as any).current = undefined;
    const anim: Built = withPause(inner, paused(true));
    anim.onStart(anim, 42, 0, null);
    expect(anim.current).toBe(42);
  });

  it('forwards the completion callback', () => {
    const inner = makeInner();
    const anim: Built = withPause(inner, paused(false));
    anim.callback(true);
    expect(inner.callback).toHaveBeenCalledWith(true);
  });

  it('ignores completion when the inner animation has no callback', () => {
    const inner = makeInner(false);
    const anim: Built = withPause(inner, paused(false));
    expect(() => anim.callback(true)).not.toThrow();
  });
});
