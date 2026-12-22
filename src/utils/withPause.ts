// Ported from react-native-redash (MIT License)
// https://github.com/wcandillon/react-native-redash/blob/master/src/Animations.ts
// react-native-redash is no longer a dependency (it pulls in a "*" semver
// range and Reanimated-2-only APIs); this keeps the same `withPause`
// contract using Reanimated 4's `defineAnimation`.
import type {
  AnimatableValue,
  Animation,
  SharedValue,
} from 'react-native-reanimated';
import { defineAnimation } from 'react-native-reanimated';

interface PausableAnimation extends Animation<PausableAnimation> {
  lastTimestamp: number;
  elapsed: number;
}

export function withPause<T>(
  nextAnimation: T,
  paused: SharedValue<boolean>
): T {
  'worklet';

  return defineAnimation<PausableAnimation>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    nextAnimation as any,
    () => {
      'worklet';

      const animation: PausableAnimation =
        typeof nextAnimation === 'function'
          ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (nextAnimation as any)()
          : // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (nextAnimation as any);

      const onFrame = (state: PausableAnimation, now: number) => {
        const { lastTimestamp, elapsed } = state;
        if (paused.value) {
          state.elapsed = now - lastTimestamp;
          return false;
        }
        const dt = now - elapsed;
        const finished = animation.onFrame(animation, dt);
        state.current = animation.current;
        state.lastTimestamp = dt;
        return finished;
      };

      const onStart = (
        state: PausableAnimation,
        value: AnimatableValue,
        now: number,
        previousState: PausableAnimation | Animation<PausableAnimation> | null
      ) => {
        state.lastTimestamp = now;
        state.elapsed = 0;
        animation.onStart(animation, value, now, previousState);
        // Start from the value being animated from (not 0, as redash did):
        // otherwise an animation that starts paused, e.g. a new `value`
        // arriving while paused, would render 0 until resumed.
        state.current = animation.current ?? value;
      };

      const callback = (finished?: boolean): void => {
        if (animation.callback) {
          animation.callback(finished);
        }
      };

      return {
        onFrame,
        onStart,
        isHigherOrder: true,
        current: animation.current,
        callback,
        previousAnimation: null,
        startTime: 0,
        started: false,
        lastTimestamp: 0,
        elapsed: 0,
      };
    }
  ) as T;
}
