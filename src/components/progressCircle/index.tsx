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

  const maskId = useMemo(
    () =>
      dashedStrokeConfig &&
      dashedStrokeConfig?.count > 0 &&
      dashedStrokeConfig?.width > 0
        ? 'url(#dashed-circle)'
        : undefined,
    [dashedStrokeConfig]
  );

  const strokeColor = useMemo(
    () => (activeStrokeSecondaryColor ? 'url(#grad)' : activeStrokeColor),
    [activeStrokeSecondaryColor, activeStrokeColor]
  );

  return (
    <Svg
      testID="progress-circle"
      width={radius * 2}
      height={radius * 2}
      viewBox={`0 0 ${radius * 2} ${radius * 2}`}
      style={styles.svg}>
      <CircleGradient
        activeStrokeColor={activeStrokeColor}
        activeStrokeSecondaryColor={activeStrokeSecondaryColor}
      />
      <DashedCircle
        circleCircumference={circleCircumference}
        strokeWidth={strokeWidth}
        circleRadius={circleRadius}
        dashedStrokeConfig={dashedStrokeConfig}
      />
      <G mask={maskId}>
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
          strokeLinecap={strokeLinecap}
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
