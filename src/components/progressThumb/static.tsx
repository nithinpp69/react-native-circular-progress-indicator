import React from 'react';
import { View } from 'react-native';

import { getArcSweep, getThumbOffset } from '../../utils/circleMath';
import type { ThumbConfigType } from '../../types';

import { getThumbStyles, thumbStyles } from './index';

type StaticProgressThumbProps = {
  fraction: number;
  strokeColor: string;
  radius: number;
  circleRadius: number;
  strokeWidth: number;
  clockwise: boolean;
  rotation: number;
  arcSweepAngle: number;
  thumbConfig?: ThumbConfigType;
  renderThumb?: () => React.ReactNode;
};

/** Non-animated thumb at the arc tip (same geometry as `ProgressThumb`). */
const StaticProgressThumb: React.FC<StaticProgressThumbProps> = ({
  fraction,
  strokeColor,
  radius,
  circleRadius,
  strokeWidth,
  clockwise,
  rotation,
  arcSweepAngle,
  thumbConfig = {},
  renderThumb,
}: StaticProgressThumbProps) => {
  const { anchorStyle, knobStyle } = getThumbStyles(
    radius,
    strokeWidth,
    thumbConfig
  );
  const { x, y } = getThumbOffset(
    fraction,
    clockwise,
    circleRadius,
    rotation,
    getArcSweep(arcSweepAngle)
  );
  return (
    <View
      testID="progress-thumb"
      pointerEvents="none"
      style={[
        thumbStyles.anchor,
        anchorStyle,
        { transform: [{ translateX: x }, { translateY: y }] },
      ]}>
      {renderThumb ? (
        renderThumb()
      ) : (
        <View
          testID="progress-thumb-knob"
          style={[
            knobStyle,
            { borderColor: thumbConfig.borderColor ?? strokeColor },
          ]}
        />
      )}
    </View>
  );
};

export default StaticProgressThumb;
