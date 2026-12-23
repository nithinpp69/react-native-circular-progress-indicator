import { Platform, processColor } from 'react-native';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import {
  Easing,
  interpolateColor,
  useAnimatedProps,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { StrokeColorConfigType } from '../types';
import { withPause } from '../utils/withPause';
import {
  getCircleRadius,
  getCircumference,
  getProgressFraction,
  getArcDashoffset,
  getArcLength,
  getArcSweep,
  getStrokeWidth,
} from '../utils/circleMath';

export interface UseAnimatedValueProps {
  value: number;
  initialValue?: number;
  radius?: number;
  duration?: number;
  delay?: number;
  maxValue?: number;
  onAnimationComplete?: () => void;
  activeStrokeWidth?: number;
  inActiveStrokeWidth?: number;
  clockwise?: boolean;
  arcSweepAngle?: number;
  startInPausedState?: boolean;
  valueSuffix?: string;
  valuePrefix?: string;
  progressFormatter?: (v: number) => number | string;
  strokeColorConfig?: StrokeColorConfigType[];
}

type Config = {
  strokeDashoffset: number;
  stroke?: string | number;
};

// react-native-svg's web setNativeProps only applies an animated `stroke`
// given as a processed color ({ payload: int32 }) and silently drops plain
// color strings; native accepts the string. Web runs animated props on the JS
// thread, so this plain function is safe there; on native it is never
// captured (see `toWebStroke` below), keeping the worklet closure copyable.
const processedStroke = (color: string) => ({
  type: 0,
  payload: processColor(color),
});

export const defaultProgressFormatter = (v: number) => {
  'worklet';

  return Math.round(v);
};

/**
 * Drives the progress animation.
 *
 * Every prop is reactive after mount (see "Behavior details" in the v5 spec):
 * - a new `value` animates from the current animated position to the new
 *   target over `duration`, with `delay` re-applied;
 * - `onAnimationComplete` fires only when an animation reaches its target
 *   (not when interrupted by a newer value) and always calls the latest prop;
 * - while paused, a new `value` replaces the target but stays paused;
 * - `reAnimate()` restarts from the current `initialValue`, un-paused.
 *   `initialValue` changes have no effect until then.
 */
export default function useAnimatedValue({
  initialValue = 0,
  radius = 60,
  maxValue = 100,
  arcSweepAngle = 360,
  startInPausedState,
  delay = 0,
  value,
  duration,
  onAnimationComplete,
  activeStrokeWidth = 10,
  inActiveStrokeWidth = 10,
  progressFormatter = defaultProgressFormatter,
  strokeColorConfig = undefined,
}: UseAnimatedValueProps) {
  const paused = useSharedValue(!!startInPausedState);
  const animatedValue = useSharedValue(initialValue);
  // The initialValue the current run started from. Only (re)set on mount and
  // by reAnimate(), so a changed `initialValue` prop doesn't move the arc.
  const startValue = useSharedValue(initialValue);

  const circleCircumference = useMemo(
    () =>
      getCircumference(
        getCircleRadius(
          radius,
          getStrokeWidth(activeStrokeWidth, inActiveStrokeWidth)
        )
      ),
    [radius, activeStrokeWidth, inActiveStrokeWidth]
  );

  const arcLength = getArcLength(
    circleCircumference,
    getArcSweep(arcSweepAngle)
  );

  // Latest props for the stable imperative methods and the completion
  // callback, so neither ever sees a stale closure.
  const latest = useRef({ value, delay, duration, initialValue });
  const onAnimationCompleteRef = useRef(onAnimationComplete);
  useEffect(() => {
    latest.current = { value, delay, duration, initialValue };
  });
  // useLayoutEffect (not useEffect) so the ref is updated/cleared
  // synchronously around commit: the completion callback crosses from the
  // worklet thread via scheduleOnRN, a hop that isn't ordered against
  // React's own effect scheduling, so a completion that lands just after
  // unmount must find the ref already cleared rather than racing a
  // not-yet-run cleanup.
  useLayoutEffect(() => {
    onAnimationCompleteRef.current = onAnimationComplete;
    return () => {
      onAnimationCompleteRef.current = undefined;
    };
  }, [onAnimationComplete]);

  // Plain JS function with a stable identity; the worklet below hands it to
  // scheduleOnRN, and it reads the latest callback on the RN thread.
  const notifyAnimationComplete = useCallback(() => {
    onAnimationCompleteRef.current?.();
  }, []);

  const animateTo = useCallback(
    (toValue: number, delayMs: number, durationMs?: number) => {
      animatedValue.set(
        withPause(
          withDelay(
            delayMs,
            withTiming(
              toValue,
              { duration: durationMs, easing: Easing.linear },
              isFinished => {
                if (isFinished) {
                  scheduleOnRN(notifyAnimationComplete);
                }
              }
            )
          ),
          paused
        )
      );
    },
    [animatedValue, paused, notifyAnimationComplete]
  );

  useEffect(() => {
    animateTo(value, delay, duration);
  }, [animateTo, value, delay, duration]);

  const pause = useCallback(() => {
    paused.set(true);
  }, [paused]);

  const play = useCallback(() => {
    paused.set(false);
  }, [paused]);

  const reAnimate = useCallback(() => {
    const current = latest.current;
    // reset the paused state to false regardless of the value of
    // startInPausedState, as calling reAnimate is expected to restart
    // the animation.
    paused.set(false);
    startValue.set(current.initialValue);
    animatedValue.set(current.initialValue);
    animateTo(current.value, current.delay, current.duration);
  }, [animateTo, animatedValue, paused, startValue]);

  const { colors, values, staticColor } = useMemo(() => {
    if (!strokeColorConfig || strokeColorConfig.length === 0) {
      return { colors: null, values: null, staticColor: undefined };
    }
    // copy before sorting: never mutate the caller's prop
    const sorted = [...strokeColorConfig].sort((a, b) => a.value - b.value);
    // interpolateColor needs at least two stops; with a single entry just
    // use its color as a static stroke instead.
    if (sorted.length === 1) {
      return { colors: null, values: null, staticColor: sorted[0].color };
    }
    return {
      colors: sorted.map(item => item.color),
      values: sorted.map(item => item.value),
      staticColor: undefined,
    };
  }, [strokeColorConfig]);

  // Shared by the arc and the thumb so they can never drift apart.
  const progressFraction = useDerivedValue(() =>
    getProgressFraction(animatedValue.value, startValue.value, maxValue)
  );
  const animatedStrokeColor = useDerivedValue(
    () =>
      staticColor ??
      (colors && values
        ? interpolateColor(animatedValue.value, values, colors)
        : undefined)
  );

  const toWebStroke = Platform.OS === 'web' ? processedStroke : undefined;

  const animatedCircleProps = useAnimatedProps(() => {
    const config: Config = {
      strokeDashoffset: getArcDashoffset(arcLength, progressFraction.value),
    };
    const strokeColor = animatedStrokeColor.value;
    if (strokeColor) {
      // The processed-color object is what react-native-svg's web renderer
      // expects at runtime; svg's prop types only describe color strings.
      config.stroke = toWebStroke
        ? (toWebStroke(strokeColor) as unknown as string)
        : strokeColor;
    }
    return config;
  });

  // No deps arrays on these hooks: Reanimated tracks each worklet's closure
  // (maxValue, arcLength, progressFormatter, ...) itself, on native and on
  // web (babel plugin), and on native it warns if deps are passed.
  const progressValue = useDerivedValue(() => {
    return `${progressFormatter(animatedValue.value)}`;
  });

  const animatedTextProps = useAnimatedProps(() => {
    const text = progressValue.value;
    return {
      // `text` is TextInput's native prop: it updates the number every frame.
      text,
      // Once an animation settles, Reanimated 4 re-renders the component with
      // the settled animated props as JS props. TextInput drops a JS `text`
      // prop and derives native `text` from `value ?? defaultValue`, so
      // without this the number snaps back to `initialValue` (iOS).
      defaultValue: text,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;
  });

  return {
    animatedCircleProps,
    animatedTextProps,
    progressFraction,
    animatedStrokeColor,
    progressValue,
    pause,
    play,
    reAnimate,
  };
}
