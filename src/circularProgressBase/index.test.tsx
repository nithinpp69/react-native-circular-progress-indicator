import React from 'react';
import { render } from '@testing-library/react-native';

import CircularProgressBase from './index';

describe('render circular progress base', () => {
  it('should render progress with minimum items', async () => {
    const { queryByTestId } = await render(<CircularProgressBase value={50} />);
    expect(queryByTestId('progress-bar')).toBeDefined();
    expect(queryByTestId('progress-circle')).toBeDefined();
  });

  it('should call onAnimationComplete function', async () => {
    jest.useFakeTimers();
    const onAnimationCompleted = jest.fn();
    await render(
      <CircularProgressBase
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
