import React, { useMemo } from 'react';
import { Circle, Defs, Mask } from 'react-native-svg';

import COLORS from '../../utils/colors';
import { getDashArray } from '../../utils/circleMath';
import type { DashedCircleProps } from '../../types';

const DashedCircle: React.FC<DashedCircleProps> = ({
  id,
  dashedStrokeConfig = { count: 0, width: 0 },
  circleCircumference,
  strokeWidth,
  circleRadius,
  sweep = 360,
}: DashedCircleProps) => {
  const strokeDashArray = useMemo(
    () =>
      getDashArray(
        circleCircumference,
        dashedStrokeConfig.count,
        dashedStrokeConfig.width,
        sweep
      ),
    [circleCircumference, dashedStrokeConfig, sweep]
  );

  if (!strokeDashArray) {
    return null;
  }

  return (
    <Defs>
      {/* react-native-svg defaults the mask region to the masked shapes'
          geometric bounding box, which excludes the stroke and clips the
          outer half of the dashes; cover the whole viewport instead. */}
      <Mask
        id={id}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="100%"
        height="100%">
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
