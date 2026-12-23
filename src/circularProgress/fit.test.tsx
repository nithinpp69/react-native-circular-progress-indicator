import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { getLineWidths } from '../utils/textFit';

import CircularProgress from './index';

// Defaults: radius 60, stroke 10 → inner radius 50, padding 5% = 2.5.
// Line heights are 1.2 x font size: value 30, title 15 (radius/4),
// subtitle 12 (radius/5); title/subtitle sit 3 (radius * 0.05) below.
const INNER = 50;
const PADDING = 2.5;
const widthsFor = (lineHeights: number[], gaps: number[]) =>
  getLineWidths({ innerRadius: INNER, lineHeights, gaps, padding: PADDING });

const style = (testID: string) =>
  StyleSheet.flatten(
    screen.getByTestId(testID, { includeHiddenElements: true }).props.style
  );

const LONG = 'A very long piece of text that cannot possibly fit in the ring';

describe('text fits inside the circle', () => {
  it('ellipsizes prefix, suffix, title and subtitle in the middle by default', async () => {
    await render(
      <CircularProgress
        value={50}
        valuePrefix={LONG}
        valueSuffix={LONG}
        title={LONG}
        subtitle={LONG}
      />
    );
    for (const id of [
      'progress-bar-value-prefix',
      'progress-bar-value-suffix',
      'progress-title-text',
      'progress-subtitle-text',
    ]) {
      const node = screen.getByTestId(id);
      expect(node.props.numberOfLines).toBe(1);
      expect(node.props.ellipsizeMode).toBe('middle');
    }
  });

  it('applies ellipsizeConfig per field', async () => {
    await render(
      <CircularProgress
        value={50}
        valuePrefix={LONG}
        valueSuffix={LONG}
        title={LONG}
        subtitle={LONG}
        ellipsizeConfig={{ value: 'head', title: 'tail', subtitle: 'clip' }}
      />
    );
    expect(
      screen.getByTestId('progress-bar-value-prefix').props.ellipsizeMode
    ).toBe('head');
    expect(
      screen.getByTestId('progress-bar-value-suffix').props.ellipsizeMode
    ).toBe('head');
    expect(screen.getByTestId('progress-title-text').props.ellipsizeMode).toBe(
      'tail'
    );
    expect(
      screen.getByTestId('progress-subtitle-text').props.ellipsizeMode
    ).toBe('clip');
  });

  it('limits every line to the circle’s chord at its height', async () => {
    await render(
      <CircularProgress value={50} title="Title" subtitle="Subtitle" />
    );
    const [value, title, subtitle] = widthsFor([36, 18, 14.4], [3, 3]);
    expect(style('progress-value-row').maxWidth).toBeCloseTo(value);
    expect(style('progress-title-text').maxWidth).toBeCloseTo(title);
    expect(style('progress-subtitle-text').maxWidth).toBeCloseTo(subtitle);
  });

  it('accounts for font sizes from the style props', async () => {
    await render(
      <CircularProgress
        value={50}
        title="Title"
        titleStyle={{ fontSize: 30 }}
      />
    );
    const [, title] = widthsFor([36, 36], [3]);
    expect(style('progress-title-text').maxWidth).toBeCloseTo(title);
  });

  it('treats a percentage marginTop as no gap', async () => {
    await render(
      <CircularProgress
        value={50}
        title="Title"
        titleStyle={{ marginTop: '10%' }}
      />
    );
    const [, title] = widthsFor([36, 18], [0]);
    expect(style('progress-title-text').maxWidth).toBeCloseTo(title);
  });

  it('centers a lone title when the value is hidden', async () => {
    await render(
      <CircularProgress value={50} title="Title" showProgressValue={false} />
    );
    const [title] = widthsFor([18], []);
    expect(style('progress-title-text').maxWidth).toBeCloseTo(title);
  });

  const measureParts = async (parts: {
    prefix?: number;
    box: number;
    suffix?: number;
  }) => {
    for (const [key, width] of Object.entries(parts)) {
      await fireEvent(
        screen.getByTestId(`progress-value-measure-${key}`, {
          includeHiddenElements: true,
        }),
        'layout',
        { nativeEvent: { layout: { width, height: 36, x: 0, y: 0 } } }
      );
    }
  };

  it('keeps the number whole and lets flex fit the affixes before measuring', async () => {
    await render(
      <CircularProgress value={50} valuePrefix={LONG} valueSuffix={LONG} />
    );
    const [available] = widthsFor([36], []);
    expect(style('progress-bar-value-prefix').flexShrink).toBe(1);
    expect(style('progress-bar-value-suffix').flexShrink).toBe(1);
    expect(style('progress-value-box').flexShrink).toBe(0);
    expect(style('progress-value-row').maxWidth).toBeCloseTo(available);
  });

  it('gives a short suffix its natural width and the long prefix the rest', async () => {
    await render(
      <CircularProgress value={50} valuePrefix={LONG} valueSuffix="%" />
    );
    const [available] = widthsFor([36], []);
    await measureParts({ prefix: 400, box: 30, suffix: 20 });
    expect(style('progress-bar-value-suffix')).toMatchObject({
      width: 20,
      flexShrink: 0,
    });
    expect(style('progress-bar-value-prefix').width).toBeCloseTo(
      available - 30 - 20
    );
    expect(style('progress-value-row').transform).toEqual([{ scale: 1 }]);
  });

  it('scales the row just enough when even an ellipsis per affix does not fit', async () => {
    await render(
      <CircularProgress value={50} valuePrefix={LONG} valueSuffix={LONG} />
    );
    const [available] = widthsFor([36], []);
    // number 80 + 1em (30) per affix = 140 > available
    await measureParts({ prefix: 400, box: 80, suffix: 400 });
    const scale = available / 140;
    const row = style('progress-value-row');
    expect(row.transform).toEqual([{ scale }]);
    expect(row.maxWidth).toBeCloseTo(140);
    expect(row.marginVertical).toBeCloseTo((-36 * (1 - scale)) / 2);
    expect(style('progress-bar-value-prefix').width).toBeCloseTo(30);
    expect(style('progress-bar-value-suffix').width).toBeCloseTo(30);
  });

  it('ignores repeated identical layout reports', async () => {
    await render(
      <CircularProgress
        value={50}
        valueSuffix="%"
        ellipsizeConfig={{ valueOverflow: 'shrink' }}
      />
    );
    const row = () =>
      fireEvent(
        screen.getByTestId('progress-value-measure', {
          includeHiddenElements: true,
        }),
        'layout',
        { nativeEvent: { layout: { width: 40, height: 36, x: 0, y: 0 } } }
      );
    await measureParts({ box: 30, suffix: 10 });
    await row();
    const before = style('progress-value-row');
    await measureParts({ box: 30, suffix: 10 });
    await row();
    expect(style('progress-value-row')).toEqual(before);
  });

  it('does not truncate or scale a row that fits', async () => {
    await render(<CircularProgress value={50} valueSuffix="%" />);
    const [available] = widthsFor([36], []);
    await measureParts({ box: 30, suffix: 20 });
    const row = style('progress-value-row');
    expect(row.transform).toEqual([{ scale: 1 }]);
    expect(row.maxWidth).toBeCloseTo(available);
    expect(style('progress-bar-value-suffix').width).toBe(20);
  });

  it('scales the whole value row down to fit in shrink mode', async () => {
    await render(
      <CircularProgress
        value={50}
        valuePrefix={LONG}
        ellipsizeConfig={{ valueOverflow: 'shrink' }}
      />
    );
    const [available] = widthsFor([36], []);
    expect(style('progress-value-row').maxWidth).toBeUndefined();
    expect(
      screen.getByTestId('progress-bar-value-prefix').props.ellipsizeMode
    ).toBeUndefined();

    // The hidden copy is measured without a width limit...
    await fireEvent(
      screen.getByTestId('progress-value-measure', {
        includeHiddenElements: true,
      }),
      'layout',
      { nativeEvent: { layout: { width: 400, height: 36, x: 0, y: 0 } } }
    );
    // ...and the visible row gets that full width, scaled to fit.
    const scale = available / 400;
    const row = style('progress-value-row');
    expect(row.width).toBe(401);
    expect(row.transform).toEqual([{ scale }]);
    expect(row.marginVertical).toBeCloseTo((-36 * (1 - scale)) / 2);
  });

  it('does not scale a row that already fits in shrink mode', async () => {
    await render(
      <CircularProgress
        value={50}
        valueSuffix="%"
        ellipsizeConfig={{ valueOverflow: 'shrink' }}
      />
    );
    await fireEvent(
      screen.getByTestId('progress-value-measure', {
        includeHiddenElements: true,
      }),
      'layout',
      { nativeEvent: { layout: { width: 40, height: 36, x: 0, y: 0 } } }
    );
    const row = style('progress-value-row');
    expect(row.transform).toEqual([{ scale: 1 }]);
    expect(row.marginVertical).toBeCloseTo(0);
  });
});
