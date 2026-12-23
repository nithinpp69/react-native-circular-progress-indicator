import React from 'react';
import { Defs, LinearGradient, Stop } from 'react-native-svg';

import { splitColorAlpha } from '../../utils/colors';
import type { CircleGradientComponentProps } from '../../types';

const CircleGradient: React.FC<CircleGradientComponentProps> = ({
  id,
  activeStrokeSecondaryColor,
  activeStrokeColor,
}: CircleGradientComponentProps) => {
  if (activeStrokeSecondaryColor) {
    const start = splitColorAlpha(activeStrokeSecondaryColor);
    const end = splitColorAlpha(activeStrokeColor ?? '#000000');
    return (
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop
            offset="0%"
            stopColor={start.color}
            stopOpacity={start.opacity}
          />
          <Stop offset="100%" stopColor={end.color} stopOpacity={end.opacity} />
        </LinearGradient>
      </Defs>
    );
  }
  return null;
};

export default React.memo(CircleGradient);
