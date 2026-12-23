import CircularProgress, {
  CircularProgressBase,
  CircularProgressWithChild,
} from './index';
import CircularProgressImpl from './circularProgress';
import CircularProgressBaseImpl from './circularProgressBase';

describe('public exports', () => {
  it('default export is CircularProgress', () => {
    expect(CircularProgress).toBe(CircularProgressImpl);
  });

  it('exports CircularProgressBase', () => {
    expect(CircularProgressBase).toBe(CircularProgressBaseImpl);
  });

  it('keeps the deprecated CircularProgressWithChild alias', () => {
    expect(CircularProgressWithChild).toBe(CircularProgressBase);
  });
});
