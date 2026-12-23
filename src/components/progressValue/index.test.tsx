import React from 'react';
import { StyleSheet } from 'react-native';
import { Platform } from 'react-native';
import { render } from '@testing-library/react-native';
import {
  useAnimatedProps,
  useAnimatedReaction,
  useSharedValue,
} from 'react-native-reanimated';

import type { ProgressValueProps } from '../../types';

import ProgressValue from './index';

// Pass-through spy on useAnimatedReaction so tests can inspect the worklets
// handed to it (the real implementation still runs).
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return {
    ...actual,
    useAnimatedReaction: jest.fn(actual.useAnimatedReaction),
  };
});

type HarnessProps = Omit<
  ProgressValueProps,
  'progressValue' | 'animatedTextProps'
>;

// ProgressValue expects a live SharedValue + animatedProps (normally supplied
// by useAnimatedValue). This harness wires up the minimum needed to render
// the component in isolation, mirroring how `CircularProgress` uses it.
function Harness(props: HarnessProps) {
  const progressValue = useSharedValue(`${props.initialValue}`);
  const animatedTextProps = useAnimatedProps(() => {
    return {
      text: progressValue.value,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;
  });

  return (
    <ProgressValue
      {...props}
      progressValue={progressValue}
      animatedTextProps={animatedTextProps}
    />
  );
}

describe('ProgressValue styles (#115, #128)', () => {
  it('applies fontFamily from progressValueStyle', async () => {
    const { getByTestId } = await render(
      <Harness initialValue={0} progressValueStyle={{ fontFamily: 'Menlo' }} />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.fontFamily).toBe('Menlo');
  });

  it('explicit progressValueColor wins over progressValueStyle color', async () => {
    const { getByTestId } = await render(
      <Harness
        initialValue={0}
        progressValueColor="red"
        progressValueStyle={{ color: 'blue' }}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.color).toBe('red');
  });

  it('explicit progressValueFontSize wins over progressValueStyle fontSize', async () => {
    const { getByTestId } = await render(
      <Harness
        initialValue={0}
        progressValueFontSize={30}
        progressValueStyle={{ fontSize: 12 }}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.fontSize).toBe(30);
  });

  it('falls back to activeStrokeColor when progressValueColor is explicitly null', async () => {
    const { getByTestId } = await render(
      <Harness
        initialValue={0}
        activeStrokeColor="green"
        // v4 treated `null` the same as not passing the prop.
        progressValueColor={null as unknown as string}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.color).toBe('green');
  });

  it('falls back to activeStrokeColor and radius/2 fontSize when nothing is set', async () => {
    const { getByTestId } = await render(
      <Harness initialValue={0} radius={60} activeStrokeColor="green" />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.color).toBe('green');
    expect(flattened.fontSize).toBe(30);
  });

  it('value text is vertically centered', async () => {
    const { getByTestId } = await render(<Harness initialValue={0} />);
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.padding).toBe(0);
    expect(flattened.includeFontPadding).toBe(false);
    expect(flattened.textAlignVertical).toBe('center');
  });
});

type Worklet = { __closure?: Record<string, unknown> | unknown[] };

// Values Reanimated must copy to the UI runtime for a worklet, i.e. its
// babel-plugin generated closure.
const closureValues = (fn: unknown): unknown[] => {
  const closure = (fn as Worklet).__closure;
  if (!closure) {
    throw new Error('expected a worklet with a __closure');
  }
  return Array.isArray(closure) ? closure : Object.values(closure);
};

describe('ProgressValue web text reaction', () => {
  // On native the reaction's worklets are copied to the UI runtime; a
  // captured React ref holding a host element triggers
  // "[Worklets] Cannot copy value of type 'ReactNativeElement'" per instance.
  it('does not capture a ref in its worklets on native', async () => {
    expect(Platform.OS).not.toBe('web');
    const spy = jest.mocked(useAnimatedReaction);
    spy.mockClear();
    await render(<Harness initialValue={0} />);
    expect(spy).toHaveBeenCalled();
    for (const [prepare, react] of spy.mock.calls) {
      for (const value of [
        ...closureValues(prepare),
        ...closureValues(react),
      ]) {
        expect(
          value !== null && typeof value === 'object' && 'current' in value
        ).toBe(false);
      }
    }
  });
});
