import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { useAnimatedProps, useSharedValue } from 'react-native-reanimated';

import type { ProgressValueProps } from '../../types';

import ProgressValue from './index';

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
