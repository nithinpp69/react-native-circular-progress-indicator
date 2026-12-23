import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { G, Circle } from 'react-native-svg';
import Animated from 'react-native-reanimated';

import COLORS from '../../utils/colors';
import {
  getArcLength,
  getArcStartAngle,
  getArcSweep,
  getCircleRadius,
  getCircumference,
  getStrokeWidth,
} from '../../utils/circleMath';
import type { ProgressCircleProps } from '../../types';
import useSvgId from '../../hooks/useSvgId';
import CircleGradient from '../circleGradient';
import DashedCircle from '../dashedCircle';

import styles from './styles';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const ProgressCircle: React.FC<ProgressCircleProps> = ({
  circleBackgroundColor = COLORS.TRANSPARENT,
  radius = 60,
  strokeLinecap = 'round',
  activeStrokeColor = COLORS.GREEN,
  activeStrokeSecondaryColor = null,
  activeStrokeWidth = 10,
  inActiveStrokeColor = COLORS.BLACK_30,
  inActiveStrokeWidth = 10,
  inActiveStrokeOpacity = 1,
  dashedStrokeConfig,
  animatedCircleProps,
  staticProgress,
  arcSweepAngle = 360,
  clockwise = true,
}: ProgressCircleProps) => {
  const gradientId = useSvgId('cpi-grad-');
  const maskId = useSvgId('cpi-mask-');

  const strokeWidth = useMemo(
    () => getStrokeWidth(activeStrokeWidth, inActiveStrokeWidth),
    [activeStrokeWidth, inActiveStrokeWidth]
  );
  const circleRadius = useMemo(
    () => getCircleRadius(radius, strokeWidth),
    [radius, strokeWidth]
  );
  const circleCircumference = useMemo(
    () => getCircumference(circleRadius),
    [circleRadius]
  );

  // Partial arcs: the SVG is rotated so the circle path starts at the arc's
  // start, and both circles are dashed to the arc's length. Counter-clockwise
  // rings are the horizontal mirror (the arc is symmetric, so it stays put).
  const sweep = getArcSweep(arcSweepAngle);
  const partial = sweep < 360;
  const arcLength = getArcLength(circleCircumference, sweep);
  const svgRotation = (((getArcStartAngle(sweep) - 90) % 360) + 360) % 360;
  const arcDashArray = partial
    ? `${arcLength} ${circleCircumference}`
    : undefined;

  const dashedMaskActive = useMemo(
    () =>
      !!dashedStrokeConfig &&
      dashedStrokeConfig.count > 0 &&
      dashedStrokeConfig.width > 0,
    [dashedStrokeConfig]
  );

  const maskUrl = useMemo(
    () => (dashedMaskActive ? `url(#${maskId})` : undefined),
    [dashedMaskActive, maskId]
  );

  // The active circle's visible stroke is a single "on" arc running from
  // the path's fixed start point to the moving progress tip (its
  // dasharray is just [circumference], so that's the only "on" interval
  // per lap). Both ends of that open sub-path -- the start point AND the
  // tip -- are free ends, so a `round` linecap caps both with a disc of
  // radius strokeWidth/2. Because the circle is closed, the shrinking
  // "off" gap between the tip and the start point gets bled into from
  // *both* sides at once, so the two caps together can close a gap up to
  // a full strokeWidth wide, not just strokeWidth/2. Once a dashed mask is
  // layered on top, that combined overshoot bridges the still-inactive
  // dashes near the tip well before the value reaches max (#123). The
  // dashed mask's own strokes already render with butt (square-cut) ends,
  // so forcing butt here removes both overshoots without changing the
  // non-dashed look (which never sets this mask).
  const activeStrokeLinecap = dashedMaskActive ? 'butt' : strokeLinecap;

  const strokeColor = useMemo(
    () =>
      activeStrokeSecondaryColor ? `url(#${gradientId})` : activeStrokeColor,
    [activeStrokeSecondaryColor, activeStrokeColor, gradientId]
  );

  const svg = (
    <Svg
      testID="progress-circle"
      width={radius * 2}
      height={radius * 2}
      viewBox={`0 0 ${radius * 2} ${radius * 2}`}
      style={{ transform: [{ rotateZ: `${svgRotation}deg` }] }}>
      <CircleGradient
        id={gradientId}
        activeStrokeColor={activeStrokeColor}
        activeStrokeSecondaryColor={activeStrokeSecondaryColor}
      />
      <DashedCircle
        id={maskId}
        circleCircumference={circleCircumference}
        strokeWidth={strokeWidth}
        circleRadius={circleRadius}
        dashedStrokeConfig={dashedStrokeConfig}
        sweep={sweep}
      />
      {sweep > 0 && (
        <G mask={maskUrl}>
          <Circle
            cx="50%"
            cy="50%"
            stroke={inActiveStrokeColor}
            strokeWidth={inActiveStrokeWidth}
            r={circleRadius}
            fill={circleBackgroundColor}
            strokeOpacity={inActiveStrokeOpacity}
            strokeDasharray={arcDashArray}
            strokeLinecap={partial ? activeStrokeLinecap : undefined}
          />
          {staticProgress ? (
            <Circle
              testID="progress-circle-active"
              cx="50%"
              cy="50%"
              stroke={staticProgress.stroke ?? strokeColor}
              strokeWidth={activeStrokeWidth}
              r={circleRadius}
              fill={COLORS.TRANSPARENT}
              strokeDasharray={arcDashArray ?? circleCircumference}
              strokeDashoffset={staticProgress.strokeDashoffset}
              strokeLinecap={activeStrokeLinecap}
            />
          ) : (
            <AnimatedCircle
              testID="progress-circle-active"
              cx="50%"
              cy="50%"
              stroke={strokeColor}
              strokeWidth={activeStrokeWidth}
              r={circleRadius}
              fill={COLORS.TRANSPARENT}
              strokeDasharray={arcDashArray ?? circleCircumference}
              strokeLinecap={activeStrokeLinecap}
              // Reanimated 4's AnimatedComponent prop types expect its newer
              // CSS-animation-flavoured `animatedProps` shape; the plain object
              // returned by `useAnimatedProps` (and threaded through our own
              // `AnimatedProps<CircleProps>` prop contract) is handled correctly
              // at runtime but doesn't structurally match that type.
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              animatedProps={animatedCircleProps as any}
            />
          )}
        </G>
      )}
    </Svg>
  );

  // Always wrapped (only scaleX changes) so toggling `clockwise` never
  // remounts the SVG and its animated props.
  return (
    <View
      testID="progress-circle-mirror"
      style={clockwise ? styles.noMirror : styles.mirror}>
      {svg}
    </View>
  );
};

export default ProgressCircle;
