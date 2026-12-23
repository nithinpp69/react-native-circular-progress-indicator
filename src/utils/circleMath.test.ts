import {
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
  // circle's visible arc has exactly one dash/gap transition (its
  // dasharray is just [circumference]), so a `round` linecap paints a disc
  // of radius strokeWidth/2 centered on that moving tip -- extending the
  // active color past the true progress point by up to strokeWidth/2 of
  // arc length. Once the remaining (uncovered) circumference drops below
  // that overshoot, the round cap bridges every still-inactive dash near
  // the tip.
  it('documents #123: round-cap overshoot exceeds the remaining arc at the reporter repro (value=98, count=50, width=1)', () => {
    const activeStrokeWidth = 10; // reporter's config leaves this at its default
    const circleRadius = getCircleRadius(30, activeStrokeWidth);
    const C = getCircumference(circleRadius);
    const fraction = getProgressFraction(98, 0, 100);
    const remainingArc = C * (1 - fraction);
    const roundCapOvershoot = activeStrokeWidth / 2;

    expect(remainingArc).toBeLessThan(roundCapOvershoot);
  });
});
