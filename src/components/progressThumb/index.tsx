import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import COLORS from '../../utils/colors';
import { getArcSweep, getThumbOffset } from '../../utils/circleMath';
import type { ThumbConfigType } from '../../types';

type ProgressThumbProps = {
  progressFraction: SharedValue<number>;
  animatedStrokeColor: SharedValue<string | undefined>;
  radius: number;
  circleRadius: number;
  strokeWidth: number;
  clockwise: boolean;
  rotation: number;
  arcSweepAngle: number;
  activeStrokeColor: string;
  thumbConfig?: ThumbConfigType;
  renderThumb?: () => React.ReactNode;
};

/**
 * Display-only thumb that rides the tip of the progress arc. Positioned from
 * the same animated fraction as the arc, on the UI thread. It lives outside
 * the rotated ring, so custom content stays upright while `rotation` is
 * applied to its position.
 */
/** Box (anchor) and default knob styles shared by the animated and static thumbs. */
export function getThumbStyles(
  radius: number,
  strokeWidth: number,
  thumbConfig: ThumbConfigType
) {
  const size = thumbConfig.size ?? strokeWidth * 1.6;
  return {
    anchorStyle: {
      width: size,
      height: size,
      left: radius - size / 2,
      top: radius - size / 2,
    },
    knobStyle: {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: thumbConfig.color ?? COLORS.WHITE,
      borderWidth: thumbConfig.borderWidth ?? 2,
    },
  };
}

const ProgressThumb: React.FC<ProgressThumbProps> = ({
  progressFraction,
  animatedStrokeColor,
  radius,
  circleRadius,
  strokeWidth,
  clockwise,
  rotation,
  arcSweepAngle,
  activeStrokeColor,
  thumbConfig = {},
  renderThumb,
}: ProgressThumbProps) => {
  const { anchorStyle, knobStyle } = useMemo(
    () => getThumbStyles(radius, strokeWidth, thumbConfig),
    [radius, strokeWidth, thumbConfig]
  );
  const explicitBorderColor = thumbConfig.borderColor;

  const sweep = getArcSweep(arcSweepAngle);
  const positionStyle = useAnimatedStyle(() => {
    const { x, y } = getThumbOffset(
      progressFraction.value,
      clockwise,
      circleRadius,
      rotation,
      sweep
    );
    return { transform: [{ translateX: x }, { translateY: y }] };
  });

  const borderStyle = useAnimatedStyle(() => ({
    borderColor:
      explicitBorderColor ?? animatedStrokeColor.value ?? activeStrokeColor,
  }));

  return (
    <Animated.View
      testID="progress-thumb"
      pointerEvents="none"
      style={[thumbStyles.anchor, anchorStyle, positionStyle]}>
      {renderThumb ? (
        renderThumb()
      ) : (
        <Animated.View
          testID="progress-thumb-knob"
          style={[knobStyle, borderStyle]}
        />
      )}
    </Animated.View>
  );
};

export const thumbStyles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
});

export default ProgressThumb;
