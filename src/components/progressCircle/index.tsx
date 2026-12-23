import React, { useMemo } from 'react';
import Svg, { G, Circle } from 'react-native-svg';
import Animated from 'react-native-reanimated';

import COLORS from '../../utils/colors';
import {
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

  // The active circle's visible arc is drawn as a single open sub-path (its
  // dasharray is just [circumference], giving exactly one dash/gap
  // transition at the moving "tip"). A `round` linecap paints a disc of
  // radius strokeWidth/2 centered on that tip, which bleeds the active
  // color circumferentially past the true progress point. Once a dashed
  // mask is layered on top, that overshoot bridges the still-inactive
  // dashes near the tip whenever the remaining progress is smaller than
  // strokeWidth/2, making the ring look fully filled well before the value
  // reaches max (#123). The dashed mask's own strokes already render with
  // butt (square-cut) ends, so forcing butt here removes the overshoot
  // without changing the non-dashed look (which never sets this mask).
  const activeStrokeLinecap = dashedMaskActive ? 'butt' : strokeLinecap;

  const strokeColor = useMemo(
    () =>
      activeStrokeSecondaryColor ? `url(#${gradientId})` : activeStrokeColor,
    [activeStrokeSecondaryColor, activeStrokeColor, gradientId]
  );

  return (
    <Svg
      testID="progress-circle"
      width={radius * 2}
      height={radius * 2}
      viewBox={`0 0 ${radius * 2} ${radius * 2}`}
      style={styles.svg}>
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
      />
      <G mask={maskUrl}>
        <Circle
          cx="50%"
          cy="50%"
          stroke={inActiveStrokeColor}
          strokeWidth={inActiveStrokeWidth}
          r={circleRadius}
          fill={circleBackgroundColor}
          strokeOpacity={inActiveStrokeOpacity}
        />
        <AnimatedCircle
          testID="progress-circle-active"
          cx="50%"
          cy="50%"
          stroke={strokeColor}
          strokeWidth={activeStrokeWidth}
          r={circleRadius}
          fill={COLORS.TRANSPARENT}
          strokeDasharray={circleCircumference}
          strokeLinecap={activeStrokeLinecap}
          // Reanimated 4's AnimatedComponent prop types expect its newer
          // CSS-animation-flavoured `animatedProps` shape; the plain object
          // returned by `useAnimatedProps` (and threaded through our own
          // `AnimatedProps<CircleProps>` prop contract) is handled correctly
          // at runtime but doesn't structurally match that type.
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          animatedProps={animatedCircleProps as any}
        />
      </G>
    </Svg>
  );
};

export default ProgressCircle;
