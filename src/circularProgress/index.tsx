import React, { forwardRef, useImperativeHandle, useMemo } from 'react';
import { Text, StyleSheet, View } from 'react-native';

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

    const styleProps = useMemo(
      () => ({
        radius,
        rotation,
        progressValueColor,
        progressValueFontSize,
        activeStrokeColor,
        titleColor,
        titleFontSize,
        showProgressValue,
        subtitleColor,
        subtitleFontSize,
      }),
      [
        radius,
        rotation,
        progressValueColor,
        progressValueFontSize,
        activeStrokeColor,
        titleColor,
        titleFontSize,
        showProgressValue,
        subtitleColor,
        subtitleFontSize,
      ]
    );

    const computedStyles = useMemo(() => styles(styleProps), [styleProps]);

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
            activeStrokeColor={activeStrokeColor}
            thumbConfig={thumbConfig}
            renderThumb={renderThumb}
          />
        )}
        <View
          testID="progress-value-container"
          style={[StyleSheet.absoluteFill, computedStyles.valueContainer]}>
          {showProgressValue && (
            <View style={computedStyles.valueContainerRow}>
              {!!valuePrefix && (
                <Text
                  testID="progress-bar-value-prefix"
                  style={[
                    computedStyles.input,
                    progressValueStyle,
                    computedStyles.fromProps,
                    valuePrefixStyle,
                  ]}
                  allowFontScaling={allowFontScaling}>
                  {valuePrefix}
                </Text>
              )}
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
                // The box is sized for the widest label; hug the lone affix.
                valueAlign={
                  !!valueSuffix && !valuePrefix
                    ? 'right'
                    : !!valuePrefix && !valueSuffix
                      ? 'left'
                      : 'center'
                }
              />
              {!!valueSuffix && (
                <Text
                  testID="progress-bar-value-suffix"
                  style={[
                    computedStyles.input,
                    progressValueStyle,
                    computedStyles.fromProps,
                    valueSuffixStyle,
                  ]}
                  allowFontScaling={allowFontScaling}>
                  {valueSuffix}
                </Text>
              )}
            </View>
          )}
          {title && title !== '' ? (
            <Text
              testID="progress-title-text"
              style={[
                computedStyles.title,
                computedStyles.titleBase,
                titleStyle,
                computedStyles.titleFromProps,
              ]}
              numberOfLines={1}
              allowFontScaling={allowFontScaling}>
              {title}
            </Text>
          ) : null}
          {subtitle && subtitle !== '' ? (
            <Text
              testID="progress-subtitle-text"
              style={[
                computedStyles.title,
                computedStyles.subtitleBase,
                subtitleStyle,
                computedStyles.subtitleFromProps,
              ]}
              numberOfLines={1}
              allowFontScaling={allowFontScaling}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }
);

export default CircularProgress;
