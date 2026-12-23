import { interpolateColor } from 'react-native-reanimated';

import {
  getArcDashoffset,
  getArcLength,
  getArcSweep,
  getCircleRadius,
  getCircumference,
  getProgressFraction,
  getStrokeWidth,
} from '../utils/circleMath';
import { getStrokeColorStops } from '../utils/strokeColor';
import type { StrokeColorConfigType } from '../types';

/**
 * The final frame of the animated ring, computed once in JS: arc offset,
 * stroke color (from strokeColorConfig) and geometry for the thumb.
 */
export function getStaticRing({
  value,
  maxValue,
  radius,
  activeStrokeWidth,
  inActiveStrokeWidth,
  arcSweepAngle,
  strokeColorConfig,
}: {
  value: number;
  maxValue: number;
  radius: number;
  activeStrokeWidth: number;
  inActiveStrokeWidth: number;
  arcSweepAngle: number;
  strokeColorConfig?: StrokeColorConfigType[];
}) {
  const strokeWidth = getStrokeWidth(activeStrokeWidth, inActiveStrokeWidth);
  const circleRadius = getCircleRadius(radius, strokeWidth);
  const fraction = getProgressFraction(value, 0, maxValue);
  const arcLength = getArcLength(
    getCircumference(circleRadius),
    getArcSweep(arcSweepAngle)
  );
  const { colors, values, staticColor } =
    getStrokeColorStops(strokeColorConfig);
  const stroke =
    staticColor ??
    (colors && values ? interpolateColor(value, values, colors) : undefined);
  return {
    strokeWidth,
    circleRadius,
    fraction,
    strokeDashoffset: getArcDashoffset(arcLength, fraction),
    stroke,
  };
}
