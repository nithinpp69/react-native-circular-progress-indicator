import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import ProgressCircle from '../components/progressCircle';
import StaticProgressThumb from '../components/progressThumb/static';
import COLORS from '../utils/colors';
import styles from '../circularProgressBase/styles';
import type { StaticCircularProgressBaseProps } from '../types';

import { getStaticRing } from './ring';

/**
 * Non-animated `CircularProgressBase`: the same ring drawn at its final
 * value with plain SVG, no Reanimated per instance. Ideal for long lists.
 */
const StaticCircularProgressBase: React.FC<StaticCircularProgressBaseProps> = ({
  value,
  circleBackgroundColor = COLORS.TRANSPARENT,
  radius = 60,
  maxValue = 100,
  strokeLinecap = 'round',
  activeStrokeColor = COLORS.GREEN,
  activeStrokeSecondaryColor = null,
  activeStrokeWidth = 10,
  inActiveStrokeColor = COLORS.BLACK_30,
  inActiveStrokeWidth = 10,
  inActiveStrokeOpacity = 1,
  clockwise = true,
  rotation = 0,
  arcSweepAngle = 360,
  dashedStrokeConfig = { count: 0, width: 0 },
  strokeColorConfig,
  thumbConfig,
  renderThumb,
  children,
}: StaticCircularProgressBaseProps) => {
  const ring = getStaticRing({
    value,
    maxValue,
    radius,
    activeStrokeWidth,
    inActiveStrokeWidth,
    arcSweepAngle,
    strokeColorConfig,
  });
  const computedStyles = useMemo(
    () => styles({ radius, rotation }),
    [radius, rotation]
  );

  return (
    <View style={computedStyles.container} testID="progress-bar">
      <View style={computedStyles.rotatingContainer}>
        <ProgressCircle
          circleBackgroundColor={circleBackgroundColor}
          radius={radius}
          strokeLinecap={strokeLinecap}
          activeStrokeColor={activeStrokeColor}
          activeStrokeSecondaryColor={activeStrokeSecondaryColor}
          activeStrokeWidth={activeStrokeWidth}
          inActiveStrokeColor={inActiveStrokeColor}
          inActiveStrokeWidth={inActiveStrokeWidth}
          inActiveStrokeOpacity={inActiveStrokeOpacity}
          staticProgress={{
            strokeDashoffset: ring.strokeDashoffset,
            stroke: ring.stroke,
          }}
          dashedStrokeConfig={dashedStrokeConfig}
          arcSweepAngle={arcSweepAngle}
          clockwise={clockwise}
        />
      </View>
      {(thumbConfig || renderThumb) && (
        <StaticProgressThumb
          fraction={ring.fraction}
          strokeColor={ring.stroke ?? activeStrokeColor}
          radius={radius}
          circleRadius={ring.circleRadius}
          strokeWidth={ring.strokeWidth}
          clockwise={clockwise}
          rotation={rotation}
          arcSweepAngle={arcSweepAngle}
          thumbConfig={thumbConfig}
          renderThumb={renderThumb}
        />
      )}
      <View
        testID="progress-value-container"
        style={[StyleSheet.absoluteFill, computedStyles.valueContainer]}>
        {children}
      </View>
    </View>
  );
};

export default StaticCircularProgressBase;
