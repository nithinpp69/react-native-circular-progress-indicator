import React, { useMemo } from 'react';
import { Circle, Defs, Mask } from 'react-native-svg';

import COLORS from '../../utils/colors';
import { getDashArray } from '../../utils/circleMath';
import type { DashedCircleProps } from '../../types';

const DashedCircle: React.FC<DashedCircleProps> = ({
  dashedStrokeConfig = { count: 0, width: 0 },
  circleCircumference,
  strokeWidth,
  circleRadius,
}: DashedCircleProps) => {
  const strokeDashArray = useMemo(
    () =>
      getDashArray(
        circleCircumference,
        dashedStrokeConfig.count,
        dashedStrokeConfig.width
      ),
    [circleCircumference, dashedStrokeConfig]
  );

  if (!strokeDashArray) {
    return null;
  }

  return (
    <Defs>
      <Mask id="dashed-circle">
        <Circle
          cx="50%"
          cy="50%"
          stroke={COLORS.WHITE}
          fill={COLORS.TRANSPARENT}
          strokeWidth={strokeWidth}
          r={circleRadius}
          strokeOpacity={1}
          strokeDasharray={strokeDashArray}
        />
      </Mask>
    </Defs>
  );
};

export default React.memo(DashedCircle);
