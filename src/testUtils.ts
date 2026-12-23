// Test-only helpers (excluded from the build via tsconfig.build.json).
import { act } from '@testing-library/react-native';
import type { screen as Screen } from '@testing-library/react-native';

type Fiber = {
  stateNode?: { jestAnimatedProps?: { value: Record<string, unknown> } };
  return: Fiber | null;
};

/**
 * Reads the live animated `strokeDashoffset` of the active progress circle.
 *
 * Reanimated does not push animated props onto the host element in Jest;
 * it writes them into `jestAnimatedProps` on the `Animated.createAnimatedComponent`
 * instance (the same store its `toHaveAnimatedProps` matcher reads). We walk
 * up from the host `progress-circle-active` node to that instance.
 */
export function getActiveDashoffset(screen: typeof Screen): number {
  const host = screen.getByTestId('progress-circle-active') as unknown as {
    unstable_fiber: Fiber | null;
  };
  let fiber = host.unstable_fiber;
  while (fiber) {
    const animatedProps = fiber.stateNode?.jestAnimatedProps?.value;
    if (animatedProps) {
      const offset = animatedProps.strokeDashoffset;
      if (typeof offset !== 'number') {
        throw new Error(
          `strokeDashoffset is not a number: ${JSON.stringify(animatedProps)}`
        );
      }
      return offset;
    }
    fiber = fiber.return;
  }
  throw new Error('No Reanimated animated component found above host node');
}

/** Reads the live animated `stroke` of the active progress circle. */
export function getActiveStroke(screen: typeof Screen): unknown {
  const host = screen.getByTestId('progress-circle-active') as unknown as {
    unstable_fiber: Fiber | null;
  };
  let fiber = host.unstable_fiber;
  while (fiber) {
    const animatedProps = fiber.stateNode?.jestAnimatedProps?.value;
    if (animatedProps) {
      return animatedProps.stroke;
    }
    fiber = fiber.return;
  }
  throw new Error('No Reanimated animated component found above host node');
}

/**
 * Advances Jest fake timers (and so Reanimated frames) inside `act`.
 * Async because RNTL 14's `act` is always async; must be awaited.
 */
export async function advance(ms: number): Promise<void> {
  await act(() => {
    jest.advanceTimersByTime(ms);
  });
}

/**
 * Reads the live animated props bag Reanimated computed for the progress
 * value `TextInput` (`testID="progress-value-text"`), i.e. what
 * `animatedTextProps` currently resolves to.
 */
export function getAnimatedTextProps(
  screen: typeof Screen
): Record<string, unknown> {
  const host = screen.getByTestId('progress-value-text') as unknown as {
    unstable_fiber: Fiber | null;
  };
  let fiber = host.unstable_fiber;
  while (fiber) {
    const animatedProps = fiber.stateNode?.jestAnimatedProps?.value;
    if (animatedProps) {
      return animatedProps;
    }
    fiber = fiber.return;
  }
  throw new Error('No Reanimated animated component found above host node');
}
