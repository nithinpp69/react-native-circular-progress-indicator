import { act, renderHook } from '@testing-library/react-native';
import { scheduleOnRN } from 'react-native-worklets';

import { advance } from '../testUtils';
import useAnimatedValue, {
  type UseAnimatedValueProps,
} from './useAnimatedValue';

// Kept in its own file: capturing and manually re-invoking the real
// scheduleOnRN callback below pokes at Reanimated's test-environment
// internals hard enough that it can leave shared state in the module
// registry dirty for *other* tests in the same file. Isolating it here
// keeps that blast radius to this one test.
jest.mock('react-native-worklets', () => {
  const actual = jest.requireActual('react-native-worklets');
  return {
    ...actual,
    scheduleOnRN: jest.fn(actual.scheduleOnRN),
  };
});

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useAnimatedValue unmount race (M3)', () => {
  it('does not call onAnimationComplete if the completion callback races unmount', async () => {
    // Capture (without invoking) the JS-thread callback the completed
    // animation worklet hands to scheduleOnRN, so it can be run manually
    // *after* unmount below -- simulating the callback's cross-thread
    // scheduling losing the race with React's own unmount/cleanup.
    let capturedCallback: (() => void) | undefined;
    jest.mocked(scheduleOnRN).mockImplementationOnce(fn => {
      capturedCallback = fn as () => void;
    });

    const onAnimationComplete = jest.fn();
    const { unmount } = await renderHook(
      (props: UseAnimatedValueProps) => useAnimatedValue(props),
      {
        initialProps: {
          value: 50,
          duration: 500,
          onAnimationComplete,
        } as UseAnimatedValueProps,
      }
    );
    await advance(600);
    expect(capturedCallback).toBeDefined();

    await act(() => {
      unmount();
    });
    // The callback arrives on the JS thread after the component has
    // already unmounted.
    act(() => capturedCallback!());

    expect(onAnimationComplete).not.toHaveBeenCalled();
  });
});
