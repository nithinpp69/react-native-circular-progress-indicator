import React from 'react';
import { render } from '@testing-library/react-native';
import type { RenderResult } from '@testing-library/react-native';
import Svg from 'react-native-svg';

import CircleGradient from './index';

type Fiber = {
  type?: { displayName?: string };
  elementType?: { displayName?: string };
  memoizedProps?: Record<string, unknown>;
  child: Fiber | null;
  sibling: Fiber | null;
};

const collectStops = (
  fiber: Fiber | null,
  out: Record<string, unknown>[] = []
): Record<string, unknown>[] => {
  for (let f = fiber; f; f = f.sibling) {
    const name = f.type?.displayName ?? f.elementType?.displayName;
    if (name === 'Stop' && f.memoizedProps) {
      out.push(f.memoizedProps);
    }
    collectStops(f.child, out);
  }
  return out;
};

const stopsOf = (container: RenderResult['container']) => {
  const [gradient] = container.queryAll(
    node => node.type === 'RNSVGLinearGradient'
  );
  return collectStops(
    (gradient as unknown as { unstable_fiber: Fiber }).unstable_fiber.child
  );
};

describe('CircleGradient', () => {
  it('renders nothing without a secondary color', async () => {
    const { container } = await render(
      <Svg>
        <CircleGradient id="g" activeStrokeColor="red" />
      </Svg>
    );
    expect(
      container.queryAll(node => node.type === 'RNSVGLinearGradient')
    ).toHaveLength(0);
  });

  it('runs from the secondary color to the active color', async () => {
    const { container } = await render(
      <Svg>
        <CircleGradient
          id="g"
          activeStrokeColor="#00ff00"
          activeStrokeSecondaryColor="#0000ff"
        />
      </Svg>
    );
    const [start, end] = stopsOf(container);
    expect(start).toMatchObject({ stopColor: '#0000ff', stopOpacity: 1 });
    expect(end).toMatchObject({ stopColor: '#00ff00', stopOpacity: 1 });
  });

  it('falls back to black when the active color is missing', async () => {
    const { container } = await render(
      <Svg>
        <CircleGradient id="g" activeStrokeSecondaryColor="#0000ff" />
      </Svg>
    );
    const [, end] = stopsOf(container);
    expect(end).toMatchObject({ stopColor: '#000000', stopOpacity: 1 });
  });
});
