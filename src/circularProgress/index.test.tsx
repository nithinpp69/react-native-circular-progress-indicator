import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import type { RenderResult } from '@testing-library/react-native';

import CircularProgress from './index';
import CircularProgressBase from '../circularProgressBase';

describe('render circular progress', () => {
  it('should render progress with minimum items', async () => {
    const { queryByTestId } = await render(<CircularProgress value={50} />);
    expect(queryByTestId('progress-bar')).toBeDefined();
    expect(queryByTestId('progress-circle')).toBeDefined();
    expect(queryByTestId('progress-title-text')).toBeNull();
    expect(queryByTestId('progress-subtitle-text')).toBeNull();
    expect(queryByTestId('progress-bar-value-prefix')).toBeNull();
    expect(queryByTestId('progress-bar-value-suffix')).toBeNull();
  });

  it('should render the given title', async () => {
    const title = 'title';
    const { getByText } = await render(
      <CircularProgress value={50} title={title} />
    );
    const titleText = getByText(title);
    expect(titleText).toBeTruthy();
  });

  it('should not display progress text if showProgressValue is false', async () => {
    const { queryByTestId } = await render(
      <CircularProgress value={50} showProgressValue={false} />
    );
    expect(queryByTestId('progress-value')).toBeNull();
  });

  it('should not render title if title is not provided', async () => {
    const { queryByTestId } = await render(<CircularProgress value={50} />);
    expect(queryByTestId('progress-title-text')).toBeNull();
  });

  it('should render subtitle', async () => {
    const subtitle = 'subtitle';
    const { getByText } = await render(
      <CircularProgress value={50} subtitle={subtitle} />
    );
    expect(getByText(subtitle)).toBeDefined();
  });

  it('should not render subtitle if subtitle is not provided', async () => {
    const { queryByTestId } = await render(<CircularProgress value={50} />);
    expect(queryByTestId('progress-subtitle-text')).toBeNull();
  });

  it('should render the progress value in the given color', async () => {
    const { getByTestId } = await render(
      <CircularProgress value={50} progressValueColor="blue" />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.color).toBe('blue');
  });

  it('falls back to activeStrokeColor when progressValueColor is explicitly null', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        activeStrokeColor="blue"
        // v4 treated `null` the same as not passing the prop.
        progressValueColor={null as unknown as string}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.color).toBe('blue');
  });

  it('should render the progress value in the given style', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        progressValueStyle={{ fontSize: 12, fontWeight: 'bold' }}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-value-text').props.style
    );
    expect(flattened.fontSize).toBe(12);
    expect(flattened.fontWeight).toBe('bold');
  });

  it('applies fontFamily from progressValueStyle to prefix and suffix text', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        valuePrefix="$"
        valueSuffix="%"
        progressValueStyle={{ fontFamily: 'Menlo' }}
      />
    );
    const prefix = StyleSheet.flatten(
      getByTestId('progress-bar-value-prefix').props.style
    );
    const suffix = StyleSheet.flatten(
      getByTestId('progress-bar-value-suffix').props.style
    );
    expect(prefix.fontFamily).toBe('Menlo');
    expect(suffix.fontFamily).toBe('Menlo');
  });

  it('explicit titleColor/titleFontSize win over titleStyle keys', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        title="hello"
        titleColor="red"
        titleFontSize={30}
        titleStyle={{ color: 'blue', fontSize: 12 }}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-title-text').props.style
    );
    expect(flattened.color).toBe('red');
    expect(flattened.fontSize).toBe(30);
  });

  it('non-conflicting titleStyle keys (fontFamily) survive', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        title="hello"
        titleStyle={{ fontFamily: 'Menlo' }}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-title-text').props.style
    );
    expect(flattened.fontFamily).toBe('Menlo');
  });

  it('explicit subtitleColor/subtitleFontSize win over subtitleStyle keys', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        subtitle="hello"
        subtitleColor="red"
        subtitleFontSize={30}
        subtitleStyle={{ color: 'blue', fontSize: 12 }}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-subtitle-text').props.style
    );
    expect(flattened.color).toBe('red');
    expect(flattened.fontSize).toBe(30);
  });

  it('non-conflicting subtitleStyle keys (fontFamily) survive', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        subtitle="hello"
        subtitleStyle={{ fontFamily: 'Menlo' }}
      />
    );
    const flattened = StyleSheet.flatten(
      getByTestId('progress-subtitle-text').props.style
    );
    expect(flattened.fontFamily).toBe('Menlo');
  });

  it('progressFormatter may return any string (#113)', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        progressFormatter={v => {
          'worklet';

          return `${Math.round(v)} pts`;
        }}
      />
    );
    expect(getByTestId('progress-value-text')).toBeTruthy();
  });

  it('should render prefix', async () => {
    const { queryByTestId } = await render(
      <CircularProgress value={50} valuePrefix={'$'} />
    );
    expect(queryByTestId('progress-bar-value-prefix')).toBeDefined();
  });

  it('should render suffix', async () => {
    const { queryByTestId } = await render(
      <CircularProgress value={50} valueSuffix={'%'} />
    );
    expect(queryByTestId('progress-bar-value-suffix')).toBeDefined();
  });

  it('should render progress-circle as a radius*2 square box', async () => {
    const radius = 60;
    const { getByTestId } = await render(
      <CircularProgress value={50} radius={radius} />
    );
    const svg = getByTestId('progress-circle');
    expect(svg.props.width).toBe(radius * 2);
    expect(svg.props.height).toBe(radius * 2);
    expect(svg.props.width).toBe(svg.props.height);
  });

  it('should call onAnimationComplete function', async () => {
    jest.useFakeTimers();
    const onAnimationCompleted = jest.fn();
    await render(
      <CircularProgress
        value={50}
        duration={1500}
        onAnimationComplete={onAnimationCompleted}
      />
    );
    jest.advanceTimersByTime(1500);
    jest.runOnlyPendingTimers();
    expect(onAnimationCompleted).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

describe('CircularProgress value sizing (#126)', () => {
  // Only labels between initialValue and value are ever displayed, so the box
  // is sized for the wider of those two (maxValue is never shown as text).
  it('sizes the value for the final label when counting up', async () => {
    const { getByTestId } = await render(
      <CircularProgress value={72} maxValue={100} />
    );
    expect(
      getByTestId('progress-value-sizer', { includeHiddenElements: true }).props
        .children
    ).toBe('72');
  });

  it('sizes the value for initialValue when counting down', async () => {
    const { getByTestId } = await render(
      <CircularProgress value={5} initialValue={100} maxValue={100} />
    );
    expect(
      getByTestId('progress-value-sizer', { includeHiddenElements: true }).props
        .children
    ).toBe('100');
  });

  it('sizes the value using progressFormatter output', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={1000}
        maxValue={1000}
        progressFormatter={(v: number) => {
          'worklet';
          return `${Math.round(v)} pts`;
        }}
      />
    );
    expect(
      getByTestId('progress-value-sizer', { includeHiddenElements: true }).props
        .children
    ).toBe('1000 pts');
  });
});

describe('CircularProgress value alignment next to affixes', () => {
  // The value box is sized for the widest label, so a shorter number must hug
  // its prefix/suffix instead of leaving a gap between them.
  const alignOf = (screen: RenderResult) =>
    StyleSheet.flatten(screen.getByTestId('progress-value-text').props.style)
      .textAlign;

  it('right-aligns the value when there is only a suffix', async () => {
    const screen = await render(
      <CircularProgress value={82} valueSuffix="%" />
    );
    expect(alignOf(screen)).toBe('right');
  });

  it('left-aligns the value when there is only a prefix', async () => {
    const screen = await render(
      <CircularProgress value={82} valuePrefix="$" />
    );
    expect(alignOf(screen)).toBe('left');
  });

  it('centers the value with both or neither affix', async () => {
    expect(alignOf(await render(<CircularProgress value={82} />))).toBe(
      'center'
    );
    expect(
      alignOf(
        await render(
          <CircularProgress value={82} valuePrefix="$" valueSuffix="k" />
        )
      )
    ).toBe('center');
  });
});

describe('value overlay positioning (#128)', () => {
  // v4 used StyleSheet.absoluteFillObject, which is undefined on recent React
  // Native, so the overlay lost its absolute positioning and the value text
  // rendered below the ring instead of centered on it.
  const expectCenteredOverlay = (style: unknown) => {
    expect(StyleSheet.flatten(style as never)).toMatchObject({
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    });
  };

  it('overlays the value text on the ring in CircularProgress', async () => {
    const { getByTestId } = await render(<CircularProgress value={50} />);
    expectCenteredOverlay(getByTestId('progress-value-container').props.style);
  });

  it('overlays children on the ring in CircularProgressBase', async () => {
    const { getByTestId } = await render(<CircularProgressBase value={50} />);
    expectCenteredOverlay(getByTestId('progress-value-container').props.style);
  });
});
