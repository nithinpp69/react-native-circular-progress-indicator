import { getWidestLabel } from './progressLabel';

const round = (v: number) => Math.round(v);

describe('getWidestLabel', () => {
  it('picks the label with the most characters', () => {
    expect(getWidestLabel(round, [0, 100, 50])).toBe('100');
  });

  it('accounts for negative values', () => {
    expect(getWidestLabel(round, [0, 10, -50])).toBe('-50');
  });

  it('uses the formatter output, not the raw number', () => {
    expect(getWidestLabel(v => `${Math.round(v)} pts`, [0, 1000])).toBe(
      '1000 pts'
    );
  });

  it('keeps the first label on a tie', () => {
    expect(getWidestLabel(round, [10, 99])).toBe('10');
  });
});
