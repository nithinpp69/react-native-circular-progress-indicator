import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { getAnimatedStyle as reanimatedGetAnimatedStyle } from 'react-native-reanimated';

import CircularProgress from '../../circularProgress';
import CircularProgressBase from '../../circularProgressBase';
import { advance } from '../../testUtils';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

// Reanimated's public type omits the argument this Jest helper takes.
const getAnimatedStyle = reanimatedGetAnimatedStyle as unknown as (
  element: unknown
) => Record<string, unknown>;

const RADIUS = 60;
const CIRCLE_RADIUS = 55; // radius - strokeWidth / 2 with the default 10

/** Center of the thumb relative to the ring center. */
const thumbCenter = () => {
  const thumb = screen.getByTestId('progress-thumb');
  const base = StyleSheet.flatten(thumb.props.style);
  const animated = getAnimatedStyle(thumb) as {
    transform?: { translateX?: number; translateY?: number }[];
  };
  const transform = Object.assign({}, ...(animated.transform ?? []));
  const size = base.width as number;
  return {
    x: (base.left as number) + size / 2 + transform.translateX - RADIUS,
    y: (base.top as number) + size / 2 + transform.translateY - RADIUS,
  };
};

const expectAt = (x: number, y: number) => {
  const c = thumbCenter();
  expect(c.x).toBeCloseTo(x, 1);
  expect(c.y).toBeCloseTo(y, 1);
};

describe('progress thumb (#118)', () => {
  it('is not rendered by default', async () => {
    await render(<CircularProgress value={50} />);
    expect(screen.queryByTestId('progress-thumb')).toBeNull();
  });

  it('renders the default knob from thumbConfig', async () => {
    await render(
      <CircularProgress
        value={50}
        activeStrokeColor="#ff0000"
        thumbConfig={{}}
      />
    );
    const knob = StyleSheet.flatten(
      screen.getByTestId('progress-thumb-knob').props.style
    );
    expect(knob).toMatchObject({
      width: 16, // 1.6 x stroke width
      height: 16,
      borderRadius: 8,
      backgroundColor: '#ffffff',
      borderWidth: 2,
    });
    expect(screen.getByTestId('progress-thumb').props.pointerEvents).toBe(
      'none'
    );
  });

  it('applies thumbConfig overrides', async () => {
    await render(
      <CircularProgress
        value={50}
        thumbConfig={{
          size: 24,
          color: '#000000',
          borderColor: '#00ff00',
          borderWidth: 4,
        }}
      />
    );
    const knob = StyleSheet.flatten(
      screen.getByTestId('progress-thumb-knob').props.style
    );
    expect(knob).toMatchObject({
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: '#000000',
      borderColor: '#00ff00',
      borderWidth: 4,
    });
  });

  it('renders custom content from renderThumb instead of the knob', async () => {
    await render(
      <CircularProgress value={50} renderThumb={() => <Text>⭐</Text>} />
    );
    expect(screen.getByText('⭐')).toBeTruthy();
    expect(screen.queryByTestId('progress-thumb-knob')).toBeNull();
  });

  it('follows the arc tip as the value animates', async () => {
    await render(
      <CircularProgress value={25} duration={500} thumbConfig={{}} />
    );
    await advance(600);
    expectAt(CIRCLE_RADIUS, 0); // 3 o'clock

    await screen.rerender(
      <CircularProgress value={50} duration={500} thumbConfig={{}} />
    );
    await advance(600);
    expectAt(0, CIRCLE_RADIUS); // 6 o'clock
  });

  it('follows counter-clockwise and rotated rings', async () => {
    await render(
      <CircularProgress
        value={25}
        duration={500}
        clockwise={false}
        thumbConfig={{}}
      />
    );
    await advance(600);
    expectAt(-CIRCLE_RADIUS, 0); // 9 o'clock

    await screen.rerender(
      <CircularProgress
        value={0}
        duration={500}
        rotation={90}
        thumbConfig={{}}
      />
    );
    await advance(600);
    expectAt(CIRCLE_RADIUS, 0); // start moved to 3 o'clock
  });

  it('stops at the end past maxValue', async () => {
    await render(
      <CircularProgress value={150} duration={500} thumbConfig={{}} />
    );
    await advance(600);
    expectAt(0, -CIRCLE_RADIUS);
  });

  it('borders the knob with the animated stroke color', async () => {
    await render(
      <CircularProgress
        value={100}
        duration={500}
        thumbConfig={{}}
        strokeColorConfig={[
          { value: 0, color: '#ff0000' },
          { value: 100, color: '#00ff00' },
        ]}
      />
    );
    await advance(600);
    const knob = getAnimatedStyle(screen.getByTestId('progress-thumb-knob'));
    expect(String((knob as { borderColor?: unknown }).borderColor)).toMatch(
      /0, ?255, ?0|#00ff00/i
    );
  });

  it('works on CircularProgressBase', async () => {
    await render(
      <CircularProgressBase
        value={25}
        duration={500}
        renderThumb={() => <Text>🔥</Text>}
      />
    );
    await advance(600);
    expect(screen.getByText('🔥')).toBeTruthy();
    expectAt(CIRCLE_RADIUS, 0);
  });
});
