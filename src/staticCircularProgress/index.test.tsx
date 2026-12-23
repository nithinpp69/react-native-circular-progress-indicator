import React from 'react';
import { processColor, StyleSheet, Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import CircularProgress, {
  StaticCircularProgress,
  StaticCircularProgressBase,
} from '../index';
import { advance, getActiveDashoffset, getActiveStroke } from '../testUtils';
import { getCircleRadius, getThumbOffset } from '../utils/circleMath';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const activeCircle = () => screen.getByTestId('progress-circle-active');
const flat = (testID: string) =>
  StyleSheet.flatten(
    screen.getByTestId(testID, { includeHiddenElements: true }).props.style
  );

/** Final animated frame of the same props, for parity checks. */
const animatedFinal = async (props: Record<string, unknown>) => {
  await render(<CircularProgress value={40} {...props} duration={500} />);
  await advance(600);
  return {
    offset: getActiveDashoffset(screen),
    stroke: getActiveStroke(screen),
  };
};

describe('StaticCircularProgress', () => {
  it('draws the same arc as the animated ring’s final frame', async () => {
    for (const props of [
      {},
      { arcSweepAngle: 270 },
      { clockwise: false, maxValue: 80 },
      { value: 150 },
    ]) {
      const animated = await animatedFinal(props);
      await render(<StaticCircularProgress value={40} {...props} />);
      expect(Number(activeCircle().props.strokeDashoffset)).toBeCloseTo(
        animated.offset,
        3
      );
      // no animated props: a plain circle
      expect(activeCircle().props.animatedProps).toBeUndefined();
    }
  });

  // react-native-svg hands host circles a processed brush: { payload: int32 }
  const strokePayload = () =>
    (activeCircle().props.stroke as { payload: number }).payload;

  it('picks the strokeColorConfig color for the value', async () => {
    const strokeColorConfig = [
      { value: 0, color: '#ff0000' },
      { value: 100, color: '#00ff00' },
    ];
    const animated = await animatedFinal({ value: 50, strokeColorConfig });
    await render(
      <StaticCircularProgress
        value={50}
        strokeColorConfig={strokeColorConfig}
      />
    );
    // the static ring uses the color the animated ring settles on
    expect(strokePayload()).toBe(processColor(animated.stroke as string));
  });

  it('uses a single strokeColorConfig entry as a flat color', async () => {
    await render(
      <StaticCircularProgress
        value={10}
        strokeColorConfig={[{ value: 0, color: '#123456' }]}
      />
    );
    expect(strokePayload()).toBe(processColor('#123456'));
  });

  it('shows the formatted value and shares the animated text layout', async () => {
    const formatter = (v: number) => {
      'worklet';
      return `${Math.round(v)} pts`;
    };
    await render(
      <StaticCircularProgress
        value={42}
        progressFormatter={formatter}
        title="Steps"
        valueSuffix="!"
      />
    );
    expect(screen.getByTestId('progress-value-text').props.children).toBe(
      '42 pts'
    );
    const staticTitle = flat('progress-title-text').maxWidth;

    await render(
      <CircularProgress
        value={42}
        progressFormatter={formatter}
        title="Steps"
        valueSuffix="!"
      />
    );
    expect(flat('progress-title-text').maxWidth).toBeCloseTo(
      staticTitle as number
    );
  });

  it('rounds the value by default and hides it with showProgressValue', async () => {
    await render(<StaticCircularProgress value={42.6} />);
    expect(screen.getByTestId('progress-value-text').props.children).toBe('43');
    await render(
      <StaticCircularProgress value={42} showProgressValue={false} />
    );
    expect(screen.queryByTestId('progress-value-text')).toBeNull();
  });

  it('places the thumb at the arc tip', async () => {
    await render(
      <StaticCircularProgress
        value={25}
        arcSweepAngle={270}
        rotation={30}
        thumbConfig={{}}
      />
    );
    const thumb = screen.getByTestId('progress-thumb');
    const style = StyleSheet.flatten(thumb.props.style);
    const t = Object.assign({}, ...(style.transform as object[])) as {
      translateX: number;
      translateY: number;
    };
    const expected = getThumbOffset(
      0.25,
      true,
      getCircleRadius(60, 10),
      30,
      270
    );
    expect(t.translateX).toBeCloseTo(expected.x);
    expect(t.translateY).toBeCloseTo(expected.y);
    expect(
      StyleSheet.flatten(screen.getByTestId('progress-thumb-knob').props.style)
        .borderColor
    ).toBe('#2ecc71');
  });

  it('renders custom thumb content', async () => {
    await render(
      <StaticCircularProgress value={25} renderThumb={() => <Text>★</Text>} />
    );
    expect(screen.getByText('★')).toBeTruthy();
    expect(screen.queryByTestId('progress-thumb-knob')).toBeNull();
  });
});

describe('StaticCircularProgressBase', () => {
  it('renders children over a static ring', async () => {
    await render(
      <StaticCircularProgressBase value={60}>
        <Text>inside</Text>
      </StaticCircularProgressBase>
    );
    expect(screen.getByText('inside')).toBeTruthy();
    expect(activeCircle().props.animatedProps).toBeUndefined();
    expect(Number(activeCircle().props.strokeDashoffset)).toBeGreaterThan(0);
  });
});

describe('StaticCircularProgressBase thumb', () => {
  const knobBorder = () =>
    StyleSheet.flatten(screen.getByTestId('progress-thumb-knob').props.style)
      .borderColor;

  it('borders the knob with the active stroke color by default', async () => {
    await render(
      <StaticCircularProgressBase
        value={30}
        activeStrokeColor="#abcdef"
        thumbConfig={{}}
      />
    );
    expect(knobBorder()).toBe('#abcdef');
  });

  it('borders the knob with the strokeColorConfig color', async () => {
    await render(
      <StaticCircularProgressBase
        value={30}
        thumbConfig={{}}
        strokeColorConfig={[{ value: 0, color: '#123456' }]}
      />
    );
    expect(knobBorder()).toBe('#123456');
  });

  it('renders custom thumb content', async () => {
    await render(
      <StaticCircularProgressBase
        value={30}
        renderThumb={() => <Text>✦</Text>}
      />
    );
    expect(screen.getByText('✦')).toBeTruthy();
  });
});
