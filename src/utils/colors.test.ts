import COLORS, { splitColorAlpha } from './colors';

describe('splitColorAlpha', () => {
  it('splits rgba() into an opaque rgb() and an opacity', () => {
    expect(splitColorAlpha('rgba(255, 0, 0, 0.5)')).toEqual({
      color: 'rgb(255, 0, 0)',
      opacity: 0.5,
    });
  });

  it('tolerates rgba() without spaces', () => {
    expect(splitColorAlpha('rgba(0,0,0,0.3)')).toEqual({
      color: 'rgb(0, 0, 0)',
      opacity: 0.3,
    });
  });

  it('splits 8-digit hex into 6-digit hex and an opacity', () => {
    expect(splitColorAlpha('#ff000080')).toEqual({
      color: '#ff0000',
      opacity: 128 / 255,
    });
  });

  it.each(['red', '#ff0000', '#f00', 'rgb(1, 2, 3)', 'transparent'])(
    'passes %s through with opacity 1',
    color => {
      expect(splitColorAlpha(color)).toEqual({ color, opacity: 1 });
    }
  );

  it('exposes the default palette', () => {
    expect(COLORS.GREEN).toBe('#2ecc71');
  });
});
