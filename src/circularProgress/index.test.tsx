import React from 'react';
import { render } from '@testing-library/react-native';

import CircularProgress from './index';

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
    expect(getByTestId('progress-value-text').props.style[2].color).toBe(
      'blue'
    );
  });

  it('should render the progress value in the given style', async () => {
    const { getByTestId } = await render(
      <CircularProgress
        value={50}
        progressValueStyle={{ fontSize: 12, fontWeight: 'bold' }}
      />
    );
    expect(getByTestId('progress-value-text').props.style[1]).toEqual({
      fontSize: 12,
      fontWeight: 'bold',
    });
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
