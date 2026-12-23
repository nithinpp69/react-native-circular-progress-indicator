import React, { useMemo } from 'react';
import { View } from 'react-native';

import ProgressCircle from '../components/progressCircle';
import StaticProgressThumb from '../components/progressThumb/static';
import StaticValue from '../components/staticValue';
import TextStack from '../components/textStack';
import { defaultProgressFormatter } from '../hooks/useAnimatedValue';
import COLORS from '../utils/colors';
import styles from '../circularProgress/styles';
import { getStaticRing } from '../staticCircularProgressBase/ring';
import type { StaticCircularProgressProps } from '../types';

/**
 * Non-animated `CircularProgress`: the same ring and text drawn at the final
 * value with plain SVG and Text, no Reanimated per instance. Ideal for long
 * lists.
 */
const StaticCircularProgress: React.FC<StaticCircularProgressProps> = ({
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
  title = '',
  titleStyle = {},
  titleColor,
  titleFontSize,
  subtitle = '',
  subtitleStyle = {},
  subtitleColor,
  subtitleFontSize,
  progressValueColor,
  progressValueStyle = {},
  progressValueFontSize,
  valuePrefix = '',
  valueSuffix = '',
  valuePrefixStyle = {},
  valueSuffixStyle = {},
  showProgressValue = true,
  progressFormatter = defaultProgressFormatter,
  allowFontScaling = true,
  ellipsizeConfig,
}: StaticCircularProgressProps) => {
  const ring = getStaticRing({
    value,
    maxValue,
    radius,
    activeStrokeWidth,
    inActiveStrokeWidth,
    arcSweepAngle,
    strokeColorConfig,
  });
  const label = `${progressFormatter(value)}`;
  const computedStyles = useMemo(
    () => styles({ radius, rotation, showProgressValue }),
    [radius, rotation, showProgressValue]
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
      <TextStack
        radius={radius}
        rotation={rotation}
        activeStrokeColor={activeStrokeColor}
        activeStrokeWidth={activeStrokeWidth}
        inActiveStrokeWidth={inActiveStrokeWidth}
        sizerText={label}
        title={title}
        titleStyle={titleStyle}
        titleColor={titleColor}
        titleFontSize={titleFontSize}
        subtitle={subtitle}
        subtitleStyle={subtitleStyle}
        subtitleColor={subtitleColor}
        subtitleFontSize={subtitleFontSize}
        progressValueColor={progressValueColor}
        progressValueStyle={progressValueStyle}
        progressValueFontSize={progressValueFontSize}
        valuePrefix={valuePrefix}
        valueSuffix={valueSuffix}
        valuePrefixStyle={valuePrefixStyle}
        valueSuffixStyle={valueSuffixStyle}
        showProgressValue={showProgressValue}
        allowFontScaling={allowFontScaling}
        ellipsizeConfig={ellipsizeConfig}
        renderValue={valueAlign => (
          <StaticValue
            label={label}
            radius={radius}
            activeStrokeColor={activeStrokeColor}
            progressValueColor={progressValueColor}
            progressValueStyle={progressValueStyle}
            progressValueFontSize={progressValueFontSize}
            allowFontScaling={allowFontScaling}
            valueAlign={valueAlign}
          />
        )}
      />
    </View>
  );
};

export default StaticCircularProgress;
