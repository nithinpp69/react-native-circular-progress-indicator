import React, { forwardRef, useImperativeHandle, useMemo } from 'react';
import { View } from 'react-native';

import ProgressCircle from '../components/progressCircle';
import ProgressThumb from '../components/progressThumb';
import useAnimatedValue, {
  defaultProgressFormatter,
} from '../hooks/useAnimatedValue';
import COLORS from '../utils/colors';
import { getCircleRadius, getStrokeWidth } from '../utils/circleMath';
import { getWidestLabel } from '../utils/progressLabel';
import type { CircularProgressProps, ProgressRef } from '../types';
import ProgressValue from '../components/progressValue';
import TextStack from '../components/textStack';

import styles from './styles';

const CircularProgress = forwardRef<ProgressRef, CircularProgressProps>(
  (props, ref) => {
    const {
      value,
      initialValue = 0,
      circleBackgroundColor = COLORS.TRANSPARENT,
      radius = 60,
      duration = 500,
      delay = 0,
      maxValue = 100,
      strokeLinecap = 'round',
      onAnimationComplete = () => null,
      activeStrokeColor = COLORS.GREEN,
      activeStrokeSecondaryColor = null,
      activeStrokeWidth = 10,
      inActiveStrokeColor = COLORS.BLACK_30,
      inActiveStrokeWidth = 10,
      inActiveStrokeOpacity = 1,
      clockwise = true,
      startInPausedState = false,
      rotation = 0,
      arcSweepAngle = 360,
      title = '',
      titleStyle = {},
      titleColor,
      titleFontSize,
      progressValueColor,
      progressValueStyle = {},
      progressValueFontSize,
      valuePrefix = '',
      valueSuffix = '',
      showProgressValue = true,
      subtitle = '',
      subtitleStyle = {},
      subtitleColor,
      subtitleFontSize,
      progressFormatter,
      allowFontScaling = true,
      dashedStrokeConfig = { count: 0, width: 0 },
      valuePrefixStyle = {},
      valueSuffixStyle = {},
      strokeColorConfig = undefined,
      thumbConfig,
      renderThumb,
      ellipsizeConfig,
    } = props;

    const {
      animatedCircleProps,
      progressFraction,
      animatedStrokeColor,
      animatedTextProps,
      progressValue,
      play,
      pause,
      reAnimate,
    } = useAnimatedValue({
      initialValue,
      radius,
      maxValue,
      clockwise,
      arcSweepAngle,
      startInPausedState,
      delay,
      value,
      duration,
      onAnimationComplete,
      activeStrokeWidth,
      inActiveStrokeWidth,
      progressFormatter,
      strokeColorConfig,
    });

    const sizerText = useMemo(
      () =>
        // Only labels between initialValue and value are ever displayed.
        getWidestLabel(progressFormatter ?? defaultProgressFormatter, [
          value,
          initialValue,
        ]),
      [progressFormatter, initialValue, value]
    );

    useImperativeHandle(ref, () => ({
      play,
      pause,
      reAnimate,
    }));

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
            animatedCircleProps={animatedCircleProps}
            dashedStrokeConfig={dashedStrokeConfig}
            arcSweepAngle={arcSweepAngle}
            clockwise={clockwise}
          />
        </View>
        {(thumbConfig || renderThumb) && (
          <ProgressThumb
            progressFraction={progressFraction}
            animatedStrokeColor={animatedStrokeColor}
            radius={radius}
            circleRadius={getCircleRadius(
              radius,
              getStrokeWidth(activeStrokeWidth, inActiveStrokeWidth)
            )}
            strokeWidth={getStrokeWidth(activeStrokeWidth, inActiveStrokeWidth)}
            clockwise={clockwise}
            rotation={rotation}
            arcSweepAngle={arcSweepAngle}
            activeStrokeColor={activeStrokeColor}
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
          sizerText={sizerText}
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
            <ProgressValue
              initialValue={initialValue}
              radius={radius}
              activeStrokeColor={activeStrokeColor}
              progressValueColor={progressValueColor}
              progressValueStyle={progressValueStyle}
              progressValueFontSize={progressValueFontSize}
              progressValue={progressValue}
              animatedTextProps={animatedTextProps}
              allowFontScaling={allowFontScaling}
              sizerText={sizerText}
              valueAlign={valueAlign}
            />
          )}
        />
      </View>
    );
  }
);

export default CircularProgress;
