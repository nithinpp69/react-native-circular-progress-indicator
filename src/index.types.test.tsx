// Type-only check (tsc-checked by `yarn typecheck`; excluded from Jest's
// build output via tsconfig.build.json's test exclude). The import below
// fails `tsc` if either type is not exported from the package entry point.
import type {
  CircularProgressBaseProps,
  CircularProgressProps,
  ThumbConfigType,
  EllipsizeConfigType,
} from './index';

// Keeps Jest from complaining about an empty test suite when this file is
// picked up by the test runner.
it('exports CircularProgressProps and CircularProgressBaseProps types', () => {
  const props: CircularProgressProps = { value: 50 };
  const baseProps: CircularProgressBaseProps = { value: 50 };
  expect(props.value).toBe(50);
  expect(baseProps.value).toBe(50);
});

it('exports ThumbConfigType', () => {
  const thumb: ThumbConfigType = { size: 20, color: '#fff' };
  const props: CircularProgressProps = { value: 50, thumbConfig: thumb };
  expect(props.thumbConfig?.size).toBe(20);
});

it('exports EllipsizeConfigType', () => {
  const config: EllipsizeConfigType = {
    title: 'tail',
    valueOverflow: 'shrink',
  };
  const props: CircularProgressProps = { value: 50, ellipsizeConfig: config };
  expect(props.ellipsizeConfig?.title).toBe('tail');
});
