import React from 'react';
import { render } from '@testing-library/react-native';

import { useAnimatedProps } from 'react-native-reanimated';

import CircularProgress from '../../circularProgress';
import ProgressCircle from './index';
import type { StrokeColorConfigType } from '../../types';

// Minimal fiber shape used to walk down from a host instance to the <Stop>
// elements react-native-svg mounts as (null-rendering) children of its
// <LinearGradient> host node. <Stop> never produces a host element, so it
// never shows up as a TestInstance; this is the only way to read the props
// react-native-svg actually received for it.
type Fiber = {
  type?: { displayName?: string };
  elementType?: { displayName?: string };
  memoizedProps?: Record<string, unknown>;
  child: Fiber | null;
  sibling: Fiber | null;
};

function findStopProps(
  fiber: Fiber | null,
  out: Record<string, unknown>[] = []
): Record<string, unknown>[] {
  let current = fiber;
  while (current) {
    const name = current.type?.displayName ?? current.elementType?.displayName;
    if (name === 'Stop' && current.memoizedProps) {
      out.push(current.memoizedProps);
    }
    findStopProps(current.child, out);
    current = current.sibling;
  }
  return out;
}

describe('ProgressCircle svg ids (#98, #102)', () => {
  it('two instances use distinct gradient ids', async () => {
    const { container, getAllByTestId } = await render(
      <>
        <CircularProgress
          value={50}
          activeStrokeColor="red"
          activeStrokeSecondaryColor="blue"
        />
        <CircularProgress
          value={50}
          activeStrokeColor="red"
          activeStrokeSecondaryColor="blue"
        />
      </>
    );

    const gradients = container.queryAll(
      node => node.type === 'RNSVGLinearGradient'
    );
    expect(gradients).toHaveLength(2);
    const ids = gradients.map(gradient => gradient.props.name as string);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);

    const activeCircles = getAllByTestId('progress-circle-active');
    expect(activeCircles).toHaveLength(2);
    expect(
      (activeCircles[0].props.stroke as { brushRef: string }).brushRef
    ).toBe(ids[0]);
    expect(
      (activeCircles[1].props.stroke as { brushRef: string }).brushRef
    ).toBe(ids[1]);
  });

  it('two instances use distinct mask ids', async () => {
    const dashedStrokeConfig = { count: 5, width: 5 };
    const { container } = await render(
      <>
        <CircularProgress value={50} dashedStrokeConfig={dashedStrokeConfig} />
        <CircularProgress value={50} dashedStrokeConfig={dashedStrokeConfig} />
      </>
    );

    const masks = container.queryAll(node => node.type === 'RNSVGMask');
    expect(masks).toHaveLength(2);
    const ids = masks.map(mask => mask.props.name as string);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBeTruthy();
    expect(ids[0]).not.toBe(ids[1]);

    const maskedGroups = container.queryAll(
      node => node.type === 'RNSVGGroup' && node.props.mask !== undefined
    );
    expect(maskedGroups.map(group => group.props.mask)).toEqual(ids);
  });

  it('does not mutate strokeColorConfig', async () => {
    const strokeColorConfig = Object.freeze([
      { value: 80, color: 'red' },
      { value: 0, color: 'blue' },
    ]);

    await render(
      <CircularProgress
        value={50}
        strokeColorConfig={strokeColorConfig as StrokeColorConfigType[]}
      />
    );

    expect(strokeColorConfig.map(c => c.value)).toEqual([80, 0]);
  });

  it('single strokeColorConfig entry', async () => {
    await render(
      <CircularProgress
        value={50}
        strokeColorConfig={[{ value: 0, color: 'red' }]}
      />
    );
  });

  it('gradient alpha: splits rgba into an opaque stopColor and matching stopOpacity', async () => {
    const { container } = await render(
      <CircularProgress
        value={50}
        activeStrokeColor="rgba(255,0,0,0.5)"
        activeStrokeSecondaryColor="blue"
      />
    );

    const gradients = container.queryAll(
      node => node.type === 'RNSVGLinearGradient'
    );
    expect(gradients).toHaveLength(1);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stops = findStopProps((gradients[0] as any).unstable_fiber);
    const activeStop = stops.find(stop => stop.offset === '100%');
    expect(activeStop).toBeDefined();
    expect(activeStop?.stopOpacity).toBe(0.5);
    expect(activeStop?.stopColor).not.toMatch(/0\.5/);
  });
});

// react-native-svg's extractStroke converts the `strokeLinecap` string prop
// into this numeric enum before it reaches the RNSVGCircle host node, so
// assertions below read the host props as numbers (see
// node_modules/react-native-svg/src/lib/extract/extractStroke.ts).
const SVG_LINECAP = { butt: 0, round: 1, square: 2 };

describe('ProgressCircle dashed stroke near max (#123)', () => {
  // Root cause: the active circle's visible stroke is a single "on" arc
  // from the path's fixed start point (p=0) to the moving tip
  // (p=C*fraction); its dasharray is just [circumference], so that's the
  // only "on" interval per lap. Both ends of that open sub-path are free
  // ends, so a `round` linecap caps *both*: the moving tip, and the fixed
  // start point. Because the circle is closed, the shrinking "off" gap
  // (from the tip around to the start point) is flanked by both caps at
  // once -- the tip's cap bleeds into the near side of the gap and the
  // start point's cap bleeds into the far side of the *same* gap (it sits
  // right next to the start point via wraparound). Each cap overshoots by
  // strokeWidth/2, so together they close the whole gap once its length
  // drops below a full strokeWidth, not just strokeWidth/2. E.g. value=98
  // with the reporter's dashedStrokeConfig={count:50, width:1} leaves only
  // ~3.14 units of circumference uncovered against a combined ~10 unit
  // overshoot (strokeWidth 10), so the ring reads as fully filled well
  // before value reaches 100 (onset is actually around value~93.6% for
  // this config, not ~96%). Dashes already render with butt (square-cut)
  // ends via DashedCircle's own mask stroke, so forcing butt on the active
  // circle whenever the dashed mask is active removes both overshoots
  // without touching the non-dashed look.
  it('forces a butt linecap on the active circle once a dashed mask is active, regardless of the requested strokeLinecap', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={98}
        strokeLinecap="round"
        dashedStrokeConfig={{ count: 50, width: 1 }}
      />
    );

    const active = getByTestId('progress-circle-active');
    expect(active.props.strokeLinecap).toBe(SVG_LINECAP.butt);
  });

  it('leaves the requested strokeLinecap alone when no dashed mask is active (default look unchanged)', async () => {
    const { getByTestId } = await render(
      <CircularProgress value={98} strokeLinecap="round" />
    );

    const active = getByTestId('progress-circle-active');
    expect(active.props.strokeLinecap).toBe(SVG_LINECAP.round);
  });

  it('leaves the requested strokeLinecap alone when dashedStrokeConfig has a zero count/width', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={98}
        strokeLinecap="round"
        dashedStrokeConfig={{ count: 0, width: 0 }}
      />
    );

    const active = getByTestId('progress-circle-active');
    expect(active.props.strokeLinecap).toBe(SVG_LINECAP.round);
  });
});

describe('dashed mask region', () => {
  // react-native-svg's <Mask> defaults to objectBoundingBox units with a
  // 0%..100% region, i.e. the masked circles' *geometric* box. That box
  // excludes the stroke, so the outer half of every dash near the axes was
  // clipped flat. The mask must cover the whole SVG viewport instead.
  it('covers the whole svg viewport in user space', async () => {
    const { container } = await render(
      <CircularProgress
        value={98}
        dashedStrokeConfig={{ count: 50, width: 4 }}
      />
    );

    const [mask] = container.queryAll(node => node.type === 'RNSVGMask');
    expect(mask.props.maskUnits).toBe(1); // userSpaceOnUse
    expect(mask.props.x).toBe('0');
    expect(mask.props.y).toBe('0');
    expect(mask.props.width).toBe('100%');
    expect(mask.props.height).toBe('100%');
  });
});

describe('ProgressCircle defaults', () => {
  function Bare() {
    const animatedCircleProps = useAnimatedProps(() => ({}));
    return <ProgressCircle animatedCircleProps={animatedCircleProps} />;
  }

  it('renders the default 120x120 ring when used directly', async () => {
    const { getByTestId } = await render(<Bare />);
    const svg = getByTestId('progress-circle');
    expect(svg.props.width).toBe(120);
    expect(svg.props.height).toBe(120);
    const active = getByTestId('progress-circle-active');
    expect(active.props.strokeWidth).toBe(10);
    expect(active.props.r).toBe(55);
    expect(active.props.strokeLinecap).toBe(SVG_LINECAP.round);
  });
});
