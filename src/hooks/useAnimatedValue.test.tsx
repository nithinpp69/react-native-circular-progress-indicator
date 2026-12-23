import React, { createRef } from 'react';
import { Platform, processColor, StyleSheet } from 'react-native';
import { act, render, renderHook, screen } from '@testing-library/react-native';
import { useAnimatedProps } from 'react-native-reanimated';

import CircularProgress from '../circularProgress';
import CircularProgressBase from '../circularProgressBase';
import type { ProgressRef } from '../types';
import { getCircleRadius, getCircumference } from '../utils/circleMath';
import {
  advance,
  getActiveDashoffset,
  getActiveStroke,
  getAnimatedTextProps,
} from '../testUtils';
import useAnimatedValue, {
  type UseAnimatedValueProps,
} from './useAnimatedValue';

// Pass-through spy on useAnimatedProps so tests can inspect how the hook
// calls it (the real implementation still runs).
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return {
    ...actual,
    useAnimatedProps: jest.fn(actual.useAnimatedProps),
  };
});

// radius 60, stroke 10 (defaults) -> drawn radius 55
const C = getCircumference(getCircleRadius(60, 10));

const expectOffset = (expected: number) => {
  // within ~1% of the circumference: tolerates one 16ms frame of slack
  // for mid-animation reads, exact enough for finished animations.
  expect(Math.abs(getActiveDashoffset(screen) - expected)).toBeLessThan(
    C * 0.01
  );
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useAnimatedValue', () => {
  it('reads real animated values (helper sanity check)', async () => {
    await render(<CircularProgressBase value={50} duration={500} />);
    expectOffset(C);
    await advance(250);
    expectOffset(C * 0.75);
    await advance(350);
    expectOffset(C / 2);
  });

  it('updates arc when value changes after mount', async () => {
    await render(<CircularProgressBase value={50} duration={500} />);
    await advance(600);
    expectOffset(C * 0.5);
    await screen.rerender(<CircularProgressBase value={75} duration={500} />);
    await advance(600);
    expectOffset(C * 0.25);
  });

  it('animates a value change from the current position', async () => {
    await render(<CircularProgressBase value={50} duration={500} />);
    await advance(600);
    await screen.rerender(<CircularProgressBase value={100} duration={500} />);
    await advance(250);
    // halfway from 50 to 100 -> 75
    expectOffset(C * 0.25);
  });

  it('recomputes arc when maxValue changes', async () => {
    await render(
      <CircularProgressBase value={50} maxValue={100} duration={500} />
    );
    await advance(600);
    expectOffset(C * 0.5);
    await screen.rerender(
      <CircularProgressBase value={50} maxValue={200} duration={500} />
    );
    await advance(600);
    expectOffset(C * 0.75);
  });

  it('respects clockwise change', async () => {
    // Direction is a horizontal mirror of the ring; the offset is the same.
    await render(<CircularProgressBase value={50} duration={500} />);
    await advance(600);
    const mirror = () =>
      StyleSheet.flatten(
        screen.getByTestId('progress-circle-mirror').props.style
      ).transform;
    expect(mirror()).toEqual([{ scaleX: 1 }]);
    await screen.rerender(
      <CircularProgressBase value={50} clockwise={false} duration={500} />
    );
    await advance(600);
    expectOffset(C * 0.5);
    expect(mirror()).toEqual([{ scaleX: -1 }]);
  });

  it('recomputes arc when stroke width changes the circumference', async () => {
    await render(<CircularProgressBase value={50} duration={500} />);
    await advance(600);
    await screen.rerender(
      <CircularProgressBase
        value={50}
        duration={500}
        activeStrokeWidth={20}
        inActiveStrokeWidth={20}
      />
    );
    await advance(600);
    const C20 = getCircumference(getCircleRadius(60, 20));
    expectOffset(C20 * 0.5);
  });

  it('interrupted animation fires callback once', async () => {
    const onAnimationComplete = jest.fn();
    await render(
      <CircularProgressBase
        value={50}
        duration={500}
        onAnimationComplete={onAnimationComplete}
      />
    );
    await advance(200);
    await screen.rerender(
      <CircularProgressBase
        value={80}
        duration={500}
        onAnimationComplete={onAnimationComplete}
      />
    );
    await advance(600);
    expect(onAnimationComplete).toHaveBeenCalledTimes(1);
    expectOffset(C * 0.2);
  });

  it('uses latest onAnimationComplete', async () => {
    const first = jest.fn();
    const second = jest.fn();
    await render(
      <CircularProgressBase
        value={50}
        duration={500}
        onAnimationComplete={first}
      />
    );
    await advance(200);
    await screen.rerender(
      <CircularProgressBase
        value={50}
        duration={500}
        onAnimationComplete={second}
      />
    );
    await advance(600);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('value change while paused stays paused', async () => {
    const ref = createRef<ProgressRef>();
    await render(
      <CircularProgressBase
        ref={ref}
        value={50}
        duration={500}
        startInPausedState
      />
    );
    await advance(600);
    expectOffset(C);
    await screen.rerender(
      <CircularProgressBase
        ref={ref}
        value={80}
        duration={500}
        startInPausedState
      />
    );
    await advance(600);
    expectOffset(C);
    await act(() => ref.current!.play());
    await advance(600);
    expectOffset(C * 0.2);
  });

  it('value change after pause() holds the current position', async () => {
    const ref = createRef<ProgressRef>();
    await render(<CircularProgressBase ref={ref} value={50} duration={500} />);
    await advance(600);
    expectOffset(C * 0.5);
    await act(() => ref.current!.pause());
    await screen.rerender(
      <CircularProgressBase ref={ref} value={80} duration={500} />
    );
    await advance(600);
    expectOffset(C * 0.5);
    await act(() => ref.current!.play());
    await advance(250);
    // halfway from 50 to 80 -> 65
    expectOffset(C * 0.35);
    await advance(350);
    expectOffset(C * 0.2);
  });

  it('pause() mid-animation freezes, play() resumes the remaining time', async () => {
    const ref = createRef<ProgressRef>();
    await render(<CircularProgressBase ref={ref} value={100} duration={500} />);
    await advance(250);
    expectOffset(C * 0.5);
    await act(() => ref.current!.pause());
    await advance(1000);
    expectOffset(C * 0.5);
    await act(() => ref.current!.play());
    await advance(125);
    expectOffset(C * 0.25);
    await advance(200);
    expectOffset(0);
  });

  it('reAnimate replays from initialValue to latest value', async () => {
    const ref = createRef<ProgressRef>();
    const onAnimationComplete = jest.fn();
    await render(
      <CircularProgressBase
        ref={ref}
        value={50}
        delay={100}
        duration={500}
        onAnimationComplete={onAnimationComplete}
      />
    );
    await advance(700);
    await screen.rerender(
      <CircularProgressBase
        ref={ref}
        value={80}
        delay={100}
        duration={500}
        onAnimationComplete={onAnimationComplete}
      />
    );
    await advance(700);
    expectOffset(C * 0.2);
    expect(onAnimationComplete).toHaveBeenCalledTimes(2);

    await act(() => ref.current!.reAnimate());
    await advance(16);
    expectOffset(C);
    // delay is applied again
    await advance(80);
    expectOffset(C);
    await advance(600);
    expectOffset(C * 0.2);
    expect(onAnimationComplete).toHaveBeenCalledTimes(3);
  });

  it('reAnimate un-pauses', async () => {
    const ref = createRef<ProgressRef>();
    await render(
      <CircularProgressBase
        ref={ref}
        value={50}
        duration={500}
        startInPausedState
      />
    );
    await advance(600);
    expectOffset(C);
    await act(() => ref.current!.reAnimate());
    await advance(600);
    expectOffset(C * 0.5);
  });

  it('initialValue change has no effect until reAnimate', async () => {
    const ref = createRef<ProgressRef>();
    await render(
      <CircularProgressBase
        ref={ref}
        value={50}
        initialValue={0}
        delay={100}
        duration={500}
      />
    );
    await advance(700);
    await screen.rerender(
      <CircularProgressBase
        ref={ref}
        value={50}
        initialValue={200}
        delay={100}
        duration={500}
      />
    );
    await advance(700);
    // denominator still max(0, 100)
    expectOffset(C * 0.5);
    await act(() => ref.current!.reAnimate());
    await advance(16);
    // (still inside the delay) starts at the new initialValue (200), denominator max(200, 100)
    expectOffset(0);
    await advance(700);
    expectOffset(C * 0.75);
  });

  it('ref is populated after mount', async () => {
    const ref = createRef<ProgressRef>();
    await render(<CircularProgressBase ref={ref} value={50} />);
    expect(typeof ref.current?.play).toBe('function');
    expect(typeof ref.current?.pause).toBe('function');
    expect(typeof ref.current?.reAnimate).toBe('function');
  });

  it('does not mutate the strokeColorConfig prop', async () => {
    const strokeColorConfig = [
      { color: '#00ff00', value: 100 },
      { color: '#ff0000', value: 0 },
    ];
    await render(
      <CircularProgressBase value={50} strokeColorConfig={strokeColorConfig} />
    );
    expect(strokeColorConfig.map(c => c.value)).toEqual([100, 0]);
  });

  // #122: a refresh that drops the value and restores it must end on the
  // latest value, both for the arc and the progress text.
  it('progress text follows rapid value changes', async () => {
    const { result, rerender } = await renderHook(
      (props: UseAnimatedValueProps) => useAnimatedValue(props),
      { initialProps: { value: 60, duration: 500 } }
    );
    await advance(600);
    expect(result.current.progressValue.value).toBe('60');
    await rerender({ value: 0, duration: 500 });
    await advance(100);
    await rerender({ value: 60, duration: 500 });
    await advance(600);
    expect(result.current.progressValue.value).toBe('60');
  });

  it('progress text uses the latest progressFormatter', async () => {
    const { result, rerender } = await renderHook(
      (props: UseAnimatedValueProps) => useAnimatedValue(props),
      { initialProps: { value: 60, duration: 500 } as UseAnimatedValueProps }
    );
    await advance(600);
    await rerender({
      value: 60,
      duration: 500,
      progressFormatter: (v: number) => {
        'worklet';
        return v.toFixed(1);
      },
    });
    await advance(16);
    expect(result.current.progressValue.value).toBe('60.0');
  });

  // #126 ("counting is weird"): reporters saw the displayed number skip and
  // jump backward mid-animation, e.g. "...,8,9,1,11,...,19,2,21" instead of
  // "...,8,9,10,11,...,19,20,21". Investigation: sampling `progressValue`
  // (the `useDerivedValue` text feeding the TextInput's `animatedProps`,
  // see src/hooks/useAnimatedValue.ts and src/components/progressValue)
  // frame-by-frame here shows the formatted sequence is always monotonic
  // and never drops a digit, both for a ~1-unit-per-frame animation (where
  // every integer should appear) and for the library's default duration.
  // That rules out a bug in the value math / `progressFormatter` rounding
  // layer under this stack (RN 0.89, Reanimated 4.8, new architecture).
  // The reports are all tied to older RN versions (e.g. "iOS 0.78" in the
  // thread) and describe exactly the kind of glitch seen when a native
  // TextInput's displayed text is mutated out of commit order across the
  // old bridge -- a transport-level race this JS-side test cannot
  // reproduce. Can't reproduce at this layer; needs visual confirmation on
  // real devices (old and new architecture) once Task 7's example app
  // exists.
  it('#126 investigation: formatted progress text is monotonic and never skips a digit (1 unit/frame)', async () => {
    const { result } = await renderHook(
      (props: UseAnimatedValueProps) => useAnimatedValue(props),
      { initialProps: { value: 21, duration: 2100 } as UseAnimatedValueProps }
    );
    const seen: string[] = [];
    for (let i = 0; i < 140; i++) {
      await advance(16);
      const current = result.current.progressValue.value;
      if (seen[seen.length - 1] !== current) {
        seen.push(current);
      }
    }
    expect(seen).toEqual(Array.from({ length: 22 }, (_, value) => `${value}`));
  });

  it('#126 investigation: formatted progress text is monotonic at the default duration', async () => {
    const { result } = await renderHook(
      (props: UseAnimatedValueProps) => useAnimatedValue(props),
      { initialProps: { value: 100, duration: 500 } as UseAnimatedValueProps }
    );
    const seen: number[] = [];
    for (let i = 0; i < 40; i++) {
      await advance(16);
      seen.push(Number(result.current.progressValue.value));
    }
    for (let i = 1; i < seen.length; i++) {
      expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1]);
    }
    expect(seen[seen.length - 1]).toBe(100);
  });

  // Native Reanimated ignores a deps array and logs "[Reanimated]
  // Dependencies should only be used on the web..." when one is passed; it
  // tracks the worklet's closure instead (which the reactivity tests above
  // still cover).
  it('never passes a deps array to useAnimatedProps on native', async () => {
    expect(Platform.OS).not.toBe('web');
    const spy = jest.mocked(useAnimatedProps);
    spy.mockClear();
    await renderHook(() =>
      useAnimatedValue({
        value: 60,
        strokeColorConfig: [
          { color: 'red', value: 0 },
          { color: 'blue', value: 100 },
        ],
      })
    );
    expect(spy).toHaveBeenCalled();
    for (const call of spy.mock.calls) {
      expect(call[1]).toBeUndefined();
    }
  });

  // iOS regression (Reanimated 4, FORCE_REACT_RENDER_FOR_SETTLED_ANIMATIONS):
  // once an animation settles, Reanimated re-renders the animated component
  // with the settled animated props spread over its JS props. TextInput
  // ignores a JS `text` prop and always sends native `text` derived from
  // `value ?? defaultValue`, so a bag holding only `text` snapped the number
  // back to `initialValue`. The bag must carry the text as `defaultValue` too.
  it('animated text props survive a settled re-render of the real TextInput', async () => {
    await render(<CircularProgress value={60} duration={500} />);
    await advance(600);
    const settled = getAnimatedTextProps(screen);
    expect(settled.text).toBe('60');

    // Reproduce Reanimated's settled render against the real (unmocked)
    // TextInput: JS props first, then the settled animated props.
    const RealTextInput = jest.requireActual(
      'react-native/Libraries/Components/TextInput/TextInput'
    ).default;
    await screen.rerender(
      <RealTextInput testID="settled" defaultValue="0" {...settled} />
    );
    expect(screen.getByTestId('settled').props.text).toBe('60');
  });
});

describe('CircularProgress imperative ref', () => {
  it('exposes play, pause and reAnimate that drive the arc', async () => {
    const ref = createRef<ProgressRef>();
    await render(
      <CircularProgress
        ref={ref}
        value={50}
        duration={500}
        startInPausedState
      />
    );
    await advance(600);
    expectOffset(C);

    await act(() => ref.current!.play());
    await advance(250);
    await act(() => ref.current!.pause());
    const pausedAt = getActiveDashoffset(screen);
    expect(pausedAt).toBeLessThan(C);
    await advance(600);
    expectOffset(pausedAt);

    await act(() => ref.current!.play());
    await advance(600);
    expectOffset(C * 0.5);

    await act(() => ref.current!.reAnimate());
    await advance(16);
    expect(getActiveDashoffset(screen)).toBeGreaterThan(C * 0.9);
    await advance(600);
    expectOffset(C * 0.5);
  });
});

describe('no Reanimated/Worklets console warnings (#127)', () => {
  // v4 called createAnimatedPropAdapter for animated stroke colors, which
  // Reanimated 4 flags with a "[Reanimated] createAnimatedPropAdapter is no
  // longer necessary" warning on every render.
  it('animating a stroke color logs no library warnings', async () => {
    const warn = jest.spyOn(console, 'warn');
    const error = jest.spyOn(console, 'error');
    const props = {
      duration: 500,
      strokeColorConfig: [
        { value: 0, color: '#ff0000' },
        { value: 100, color: '#00ff00' },
      ],
      dashedStrokeConfig: { count: 20, width: 4 },
      activeStrokeSecondaryColor: '#0000ff',
    };
    await render(<CircularProgress value={40} {...props} />);
    await advance(600);
    await screen.rerender(<CircularProgress value={90} {...props} />);
    await advance(600);
    await screen.unmount();

    const libraryMessages = [...warn.mock.calls, ...error.mock.calls]
      .map(args => args.map(String).join(' '))
      .filter(message => /\[(Reanimated|Worklets)\]/.test(message));
    expect(libraryMessages).toEqual([]);
    warn.mockRestore();
    error.mockRestore();
  });
});

describe('screen refresh (#122)', () => {
  // A pull-to-refresh re-renders the parent; with v4 on new React Native the
  // value text snapped back to initialValue (0) and the ring did not animate
  // when the refreshed data reset and restored the value.
  it('keeps the value when the parent re-renders with the same value', async () => {
    await render(<CircularProgress value={70} duration={500} title="Steps" />);
    await advance(600);
    expectOffset(C * 0.3);
    expect(getAnimatedTextProps(screen).text).toBe('70');

    // "Refresh": unrelated props change, value stays the same.
    await screen.rerender(
      <CircularProgress value={70} duration={500} title="Refreshed" />
    );
    await advance(600);
    expectOffset(C * 0.3);
    const text = getAnimatedTextProps(screen);
    expect(text.text).toBe('70');
    expect(text.defaultValue).toBe('70');
  });

  it('re-animates when a refresh resets and then restores the value', async () => {
    await render(<CircularProgress value={70} duration={500} />);
    await advance(600);

    // Loading state: value reset to 0.
    await screen.rerender(<CircularProgress value={0} duration={500} />);
    await advance(600);
    expectOffset(C);
    expect(getAnimatedTextProps(screen).text).toBe('0');

    // Data arrives: value restored and animated back up.
    await screen.rerender(<CircularProgress value={70} duration={500} />);
    await advance(250);
    const midway = getActiveDashoffset(screen);
    expect(midway).toBeLessThan(C);
    expect(midway).toBeGreaterThan(C * 0.3);
    await advance(400);
    expectOffset(C * 0.3);
    expect(getAnimatedTextProps(screen).text).toBe('70');
  });
});

describe('values above maxValue (#121)', () => {
  // The ring stays completely filled past maxValue while the text keeps
  // showing the real value.
  it('fills the ring and shows the real value when value exceeds maxValue', async () => {
    await render(
      <CircularProgress value={150} maxValue={100} duration={500} />
    );
    await advance(600);
    expectOffset(0);
    expect(getAnimatedTextProps(screen).text).toBe('150');
  });

  it('stays filled while the value keeps growing past maxValue', async () => {
    await render(<CircularProgress value={100} duration={500} />);
    await advance(600);
    expectOffset(0);
    await screen.rerender(<CircularProgress value={240} duration={500} />);
    await advance(250);
    expectOffset(0); // never goes past a full circle mid-animation
    await advance(400);
    expectOffset(0);
    expect(getAnimatedTextProps(screen).text).toBe('240');
  });

  it('fills counter-clockwise rings the same way', async () => {
    await render(
      <CircularProgress value={150} clockwise={false} duration={500} />
    );
    await advance(600);
    expectOffset(0);
    expect(screen.getByTestId('progress-circle-mirror')).toBeTruthy();
  });
});

describe('animated stroke color on web', () => {
  // react-native-svg's web setNativeProps only applies `stroke` when it is a
  // processed color object ({ payload: int32 }); a plain color string is
  // silently dropped, so strokeColorConfig never changed color on web.
  const config = [
    { value: 0, color: '#ff0000' },
    { value: 100, color: '#00ff00' },
  ];

  it('sends the processed color object on web', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    await render(
      <CircularProgress value={100} duration={500} strokeColorConfig={config} />
    );
    await advance(600);
    const stroke = getActiveStroke(screen) as { type: number; payload: number };
    expect(stroke).toEqual({
      type: 0,
      payload: processColor('rgba(0, 255, 0, 1)'),
    });
    jest.restoreAllMocks();
  });

  it('keeps a plain color string on native', async () => {
    await render(
      <CircularProgress value={100} duration={500} strokeColorConfig={config} />
    );
    await advance(600);
    expect(typeof getActiveStroke(screen)).toBe('string');
  });
});
