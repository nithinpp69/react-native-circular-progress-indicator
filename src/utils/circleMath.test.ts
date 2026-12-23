import {
  getThumbOffset,
  getCircleRadius,
  getCircumference,
  getDashArray,
  getProgressFraction,
  getStrokeDashoffset,
  getStrokeWidth,
} from './circleMath';

describe('circleMath', () => {
  it('getStrokeWidth returns the max of the two stroke widths', () => {
    expect(getStrokeWidth(10, 5)).toBe(10);
    expect(getStrokeWidth(5, 10)).toBe(10);
  });

  it('getCircleRadius computes the drawn radius inside a radius*2 box', () => {
    expect(getCircleRadius(60, 10)).toBe(55);
    expect(getCircleRadius(4, 10)).toBe(0); // Review Focus 3
  });

  it('getProgressFraction clamps and divides by the max/initial denominator', () => {
    expect(getProgressFraction(50, 0, 100)).toBe(0.5);
    expect(getProgressFraction(150, 0, 100)).toBe(1); // clamp
    expect(getProgressFraction(-5, 0, 100)).toBe(0);
    expect(getProgressFraction(5, 10, 10)).toBe(0.5); // countdown recipe
    expect(getProgressFraction(5, 0, 0)).toBe(1); // maxValue 0 -> denominator 1, clamped
    expect(getProgressFraction(5, 20, 10)).toBe(0.25); // initialValue > maxValue
  });

  it('getProgressFraction guards against non-finite results', () => {
    expect(getProgressFraction(NaN, 0, 100)).toBe(0);
    expect(getProgressFraction(Infinity, 0, 100)).toBe(1);
  });

  it('getStrokeDashoffset respects direction', () => {
    const C = getCircumference(55);
    expect(getStrokeDashoffset(C, 0.25, true)).toBeCloseTo(C * 0.75);
    expect(getStrokeDashoffset(C, 0.25, false)).toBeCloseTo(C * 1.25);
    expect(
      Number.isFinite(
        getStrokeDashoffset(C, getProgressFraction(1, 0, 0), true)
      )
    ).toBe(true);
  });

  it('getDashArray returns undefined unless count and width are positive', () => {
    const C = getCircumference(55);
    expect(getDashArray(C, 0, 5)).toBeUndefined();
    expect(getDashArray(100, 10, 5)).toBe('5 5');
    expect(getDashArray(100, 100, 20)).toBe('20 0'); // Review Focus 4
  });

  // #123: pins why a `round` linecap on the active circle makes a dashed
  // ring look fully filled well before value reaches max. The active
  // circle's visible stroke is a single "on" arc from the path's fixed
  // start point to the moving tip (its dasharray is just [circumference]),
  // so both of those are free ends of an open sub-path and both get capped
  // by `round`. Because the circle is closed, the shrinking "off" gap
  // between the tip and the start point is bled into from *both* ends at
  // once -- the tip's cap (radius strokeWidth/2) from the near side, the
  // start point's cap (radius strokeWidth/2) from the far side (it sits
  // right next to the start point via wraparound). Together they can
  // bridge a gap up to a full strokeWidth wide, not just strokeWidth/2.
  it('documents #123: combined round-cap overshoot (both arc ends) exceeds the remaining arc at the reporter repro (value=98, count=50, width=1)', () => {
    const activeStrokeWidth = 10; // reporter's config leaves this at its default
    const circleRadius = getCircleRadius(30, activeStrokeWidth);
    const C = getCircumference(circleRadius);
    const fraction = getProgressFraction(98, 0, 100);
    const remainingArc = C * (1 - fraction);
    // Tip cap (strokeWidth/2) + start-point cap (strokeWidth/2), both
    // bleeding into the same remaining gap from opposite ends.
    const combinedRoundCapOvershoot = activeStrokeWidth;

    expect(remainingArc).toBeLessThan(combinedRoundCapOvershoot);
  });
});

describe('getThumbOffset', () => {
  // Offset of the arc tip from the ring's center, in screen coordinates
  // (y grows downward). Progress starts at 12 o'clock.
  const r = 55;
  const close = (p: { x: number; y: number }, x: number, y: number) => {
    expect(p.x).toBeCloseTo(x, 6);
    expect(p.y).toBeCloseTo(y, 6);
  };

  it("starts at 12 o'clock", () => {
    close(getThumbOffset(0, true, r, 0), 0, -r);
  });

  it('moves clockwise by default', () => {
    close(getThumbOffset(0.25, true, r, 0), r, 0);
    close(getThumbOffset(0.5, true, r, 0), 0, r);
    close(getThumbOffset(0.75, true, r, 0), -r, 0);
    close(getThumbOffset(1, true, r, 0), 0, -r);
  });

  it('moves counter-clockwise when clockwise is false', () => {
    close(getThumbOffset(0.25, false, r, 0), -r, 0);
    close(getThumbOffset(0.5, false, r, 0), 0, r);
  });

  it('applies the ring rotation (degrees, clockwise)', () => {
    close(getThumbOffset(0, true, r, 90), r, 0);
    close(getThumbOffset(0.25, true, r, -90), 0, -r);
  });
});
