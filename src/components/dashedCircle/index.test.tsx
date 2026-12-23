import React from 'react';
import { render } from '@testing-library/react-native';
import Svg from 'react-native-svg';

import DashedCircle from './index';

const base = {
  id: 'm',
  circleCircumference: 100,
  strokeWidth: 10,
  circleRadius: 55,
};

describe('DashedCircle', () => {
  it('renders no mask by default', async () => {
    const { container } = await render(
      <Svg>
        <DashedCircle {...base} />
      </Svg>
    );
    expect(container.queryAll(node => node.type === 'RNSVGMask')).toHaveLength(
      0
    );
  });

  it('renders no mask when the dash config is empty', async () => {
    const { container } = await render(
      <Svg>
        <DashedCircle {...base} dashedStrokeConfig={{ count: 10, width: 0 }} />
      </Svg>
    );
    expect(container.queryAll(node => node.type === 'RNSVGMask')).toHaveLength(
      0
    );
  });

  it('renders a dashed mask circle with the computed dash array', async () => {
    const { container } = await render(
      <Svg>
        <DashedCircle {...base} dashedStrokeConfig={{ count: 10, width: 5 }} />
      </Svg>
    );
    const [mask] = container.queryAll(node => node.type === 'RNSVGMask');
    expect(mask.props.name).toBe('m');
    const [circle] = container.queryAll(node => node.type === 'RNSVGCircle');
    expect(circle.props.strokeDasharray).toEqual(['5', '5']);
    expect(circle.props.strokeWidth).toBe(10);
    expect(circle.props.r).toBe(55);
  });
});
