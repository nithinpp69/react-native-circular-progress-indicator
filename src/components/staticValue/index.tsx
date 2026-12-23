import React, { useMemo } from 'react';
import { Text, type TextStyle } from 'react-native';

import styles from '../progressValue/styles';

type StaticValueProps = {
  label: string;
  radius: number;
  activeStrokeColor: string;
  progressValueColor?: string;
  progressValueFontSize?: number;
  progressValueStyle?: TextStyle;
  allowFontScaling?: boolean;
  valueAlign: 'left' | 'center' | 'right';
};

/** The number for the static components: plain Text, same look as ProgressValue. */
const StaticValue: React.FC<StaticValueProps> = ({
  label,
  radius,
  activeStrokeColor,
  progressValueColor,
  progressValueFontSize,
  progressValueStyle,
  allowFontScaling,
  valueAlign,
}: StaticValueProps) => {
  const computedStyles = useMemo(
    () =>
      styles({
        radius,
        activeStrokeColor,
        progressValueColor,
        progressValueFontSize,
      }),
    [radius, activeStrokeColor, progressValueColor, progressValueFontSize]
  );
  return (
    <Text
      testID="progress-value-text"
      style={[
        computedStyles.input,
        { textAlign: valueAlign },
        progressValueStyle,
        computedStyles.fromProps,
        computedStyles.box,
      ]}
      numberOfLines={1}
      allowFontScaling={allowFontScaling}>
      {label}
    </Text>
  );
};

export default StaticValue;
