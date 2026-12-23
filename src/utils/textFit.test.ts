import {
  allocateAffixWidths,
  estimateLineHeight,
  getLineWidths,
} from './textFit';

const chord = (r: number, y: number) => 2 * Math.sqrt(r * r - y * y);

describe('getLineWidths', () => {
  it('gives a single centered line the chord at its top/bottom edge', () => {
    const [width] = getLineWidths({
      innerRadius: 50,
      lineHeights: [20],
      gaps: [],
      padding: 0,
    });
    expect(width).toBeCloseTo(chord(50, 10));
  });

  it('stacks lines around the center and uses each line’s farther edge', () => {
    // total height 20 + 4 + 10 = 34 → top at -17
    const [value, title] = getLineWidths({
      innerRadius: 50,
      lineHeights: [20, 10],
      gaps: [4],
      padding: 0,
    });
    expect(value).toBeCloseTo(chord(50, 17)); // spans -17..3, top is farther
    expect(title).toBeCloseTo(chord(50, 17)); // spans 7..17, bottom is farther
  });

  it('subtracts the padding from both sides', () => {
    const [width] = getLineWidths({
      innerRadius: 50,
      lineHeights: [20],
      gaps: [],
      padding: 5,
    });
    expect(width).toBeCloseTo(chord(50, 10) - 10);
  });

  it('never goes negative for lines outside the circle', () => {
    expect(
      getLineWidths({
        innerRadius: 10,
        lineHeights: [40],
        gaps: [],
        padding: 2,
      })
    ).toEqual([0]);
  });

  it('treats missing gaps as 0', () => {
    expect(
      getLineWidths({
        innerRadius: 50,
        lineHeights: [10, 10],
        gaps: [],
        padding: 0,
      })
    ).toEqual(
      getLineWidths({
        innerRadius: 50,
        lineHeights: [10, 10],
        gaps: [0],
        padding: 0,
      })
    );
  });

  it('returns no widths for no lines', () => {
    expect(
      getLineWidths({ innerRadius: 50, lineHeights: [], gaps: [], padding: 0 })
    ).toEqual([]);
  });
});

describe('estimateLineHeight', () => {
  it('uses lineHeight when set, otherwise 1.2 x fontSize', () => {
    expect(estimateLineHeight({ fontSize: 20 })).toBe(24);
    expect(estimateLineHeight({ fontSize: 20, lineHeight: 30 })).toBe(30);
    expect(estimateLineHeight({})).toBe(0);
  });
});

describe('allocateAffixWidths', () => {
  const base = { prefixMin: 30, suffixMin: 30 };

  it('leaves affixes at their natural width when everything fits', () => {
    expect(
      allocateAffixWidths({
        ...base,
        available: 200,
        box: 50,
        prefix: 40,
        suffix: 30,
      })
    ).toEqual({ scale: 1, rowWidth: 200, prefixWidth: 40, suffixWidth: 30 });
  });

  it('gives a short affix its natural width and the rest to the long one', () => {
    expect(
      allocateAffixWidths({
        ...base,
        available: 150,
        box: 50,
        prefix: 300,
        suffix: 20,
      })
    ).toEqual({ scale: 1, rowWidth: 150, prefixWidth: 80, suffixWidth: 20 });
    expect(
      allocateAffixWidths({
        ...base,
        available: 150,
        box: 50,
        prefix: 20,
        suffix: 300,
      })
    ).toEqual({ scale: 1, rowWidth: 150, prefixWidth: 20, suffixWidth: 80 });
  });

  it('splits the space evenly between two long affixes', () => {
    expect(
      allocateAffixWidths({
        ...base,
        available: 150,
        box: 50,
        prefix: 300,
        suffix: 200,
      })
    ).toEqual({ scale: 1, rowWidth: 150, prefixWidth: 50, suffixWidth: 50 });
  });

  it('scales the row when even minimum affixes do not fit', () => {
    // box 56 + 42.5 + 42.5 = 141 > 133.6
    const result = allocateAffixWidths({
      available: 133.6,
      box: 56,
      prefix: 400,
      suffix: 400,
      prefixMin: 42.5,
      suffixMin: 42.5,
    });
    expect(result.rowWidth).toBeCloseTo(141);
    expect(result.scale).toBeCloseTo(133.6 / 141);
    expect(result.prefixWidth).toBeCloseTo(42.5);
    expect(result.suffixWidth).toBeCloseTo(42.5);
  });

  it('never reserves more than an affix needs for its minimum', () => {
    // a 10-wide "%" needs only 10, not the 30 minimum
    const result = allocateAffixWidths({
      ...base,
      available: 60,
      box: 50,
      prefix: 0,
      suffix: 10,
    });
    expect(result).toEqual({
      scale: 1,
      rowWidth: 60,
      prefixWidth: 0,
      suffixWidth: 10,
    });
  });
});
