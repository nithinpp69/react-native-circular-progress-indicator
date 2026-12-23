import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import CircularProgress from '../../circularProgress';
import CircularProgressBase from '../../circularProgressBase';
import { advance, getActiveDashoffset } from '../../testUtils';
import { getCircleRadius, getCircumference } from '../../utils/circleMath';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const R = getCircleRadius(60, 10); // 55
const C = getCircumference(R);

const svgRotation = () =>
  StyleSheet.flatten(screen.getByTestId('progress-circle').props.style)
    .transform;
const hostCircles = (container: {
  queryAll: (p: (n: { type: string }) => boolean) => unknown[];
}) =>
  container.queryAll(node => node.type === 'RNSVGCircle') as {
    props: Record<string, unknown>;
  }[];

describe('arcSweepAngle', () => {
  it('keeps the full ring unchanged by default', async () => {
    const { container } = await render(<CircularProgress value={50} />);
    expect(svgRotation()).toEqual([{ rotateZ: '270deg' }]);
    const [track] = hostCircles(container);
    expect(track.props.strokeDasharray).toBeUndefined();
    expect(
      StyleSheet.flatten(
        screen.getByTestId('progress-circle-mirror').props.style
      ).transform
    ).toEqual([{ scaleX: 1 }]);
  });

  it('draws only the arc for a partial sweep, gap at the bottom', async () => {
    const { container } = await render(
      <CircularProgress value={50} arcSweepAngle={270} />
    );
    // arc starts at 225deg from 12 o'clock -> SVG path start rotated by 135
    expect(svgRotation()).toEqual([{ rotateZ: '135deg' }]);
    const [track] = hostCircles(container);
    expect(track.props.strokeDasharray).toEqual([String(C * 0.75), String(C)]);
    expect(track.props.strokeLinecap).toBe(1); // round, matching the progress
  });

  it('fills the arc proportionally', async () => {
    await render(
      <CircularProgress value={50} arcSweepAngle={180} duration={500} />
    );
    await advance(600);
    expect(getActiveDashoffset(screen)).toBeCloseTo((C / 2) * 0.5, 1);
  });

  it('mirrors counter-clockwise rings', async () => {
    await render(
      <CircularProgress value={50} arcSweepAngle={180} clockwise={false} />
    );
    expect(
      StyleSheet.flatten(
        screen.getByTestId('progress-circle-mirror').props.style
      ).transform
    ).toEqual([{ scaleX: -1 }]);
  });

  it('draws nothing for a 0 sweep', async () => {
    const { container } = await render(
      <CircularProgress value={50} arcSweepAngle={0} />
    );
    expect(hostCircles(container)).toHaveLength(0);
  });

  it('spreads dashes over the arc only', async () => {
    const { container } = await render(
      <CircularProgress
        value={50}
        arcSweepAngle={180}
        dashedStrokeConfig={{ count: 5, width: 4 }}
      />
    );
    const mask = container.queryAll(node => node.type === 'RNSVGMask')[0] as {
      props: Record<string, unknown>;
    };
    expect(mask).toBeTruthy();
    const maskCircle = hostCircles(container)[0];
    const gap = (C / 2 - 5 * 4) / 4;
    expect(maskCircle.props.strokeDasharray).toEqual(['4', String(gap)]);
  });

  it('moves the thumb along the arc', async () => {
    await render(
      <CircularProgressBase
        value={100}
        arcSweepAngle={180}
        duration={500}
        renderThumb={() => <Text>•</Text>}
      />
    );
    await advance(600);
    const thumb = screen.getByTestId('progress-thumb');
    const base = StyleSheet.flatten(thumb.props.style);
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getAnimatedStyle } = require('react-native-reanimated') as {
      getAnimatedStyle: (e: unknown) => {
        transform: { translateX?: number; translateY?: number }[];
      };
    };
    const t = Object.assign({}, ...getAnimatedStyle(thumb).transform);
    const size = base.width as number;
    expect((base.left as number) + size / 2 + t.translateX - 60).toBeCloseTo(
      R,
      1
    ); // ends at 3 o'clock
    expect((base.top as number) + size / 2 + t.translateY - 60).toBeCloseTo(
      0,
      1
    );
  });
});
