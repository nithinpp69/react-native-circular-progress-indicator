import React, { forwardRef, useImperativeHandle, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import ProgressCircle from '../components/progressCircle';
import ProgressThumb from '../components/progressThumb';
import useAnimatedValue from '../hooks/useAnimatedValue';
import COLORS from '../utils/colors';
import { getCircleRadius, getStrokeWidth } from '../utils/circleMath';
import type { CircularProgressBaseProps, ProgressRef } from '../types';

import styles from './styles';

const CircularProgressBase = forwardRef<ProgressRef, CircularProgressBaseProps>(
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
      dashedStrokeConfig = { count: 0, width: 0 },
      strokeColorConfig = undefined,
      thumbConfig,
      renderThumb,
      children,
    } = props;

    const {
      animatedCircleProps,
      progressFraction,
      animatedStrokeColor,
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
      strokeColorConfig,
    });

    useImperativeHandle(ref, () => ({
      play,
      pause,
      reAnimate,
    }));

    const styleProps = useMemo(
      () => ({
        radius,
        rotation,
      }),
      [radius, rotation]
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
        <View
          testID="progress-value-container"
          style={[StyleSheet.absoluteFill, computedStyles.valueContainer]}>
          {children}
        </View>
      </View>
    );
  }
);

export default CircularProgressBase;
