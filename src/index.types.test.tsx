// Type-only check (tsc-checked by `yarn typecheck`; excluded from Jest's
// build output via tsconfig.build.json's test exclude). The import below
// fails `tsc` if either type is not exported from the package entry point.
import type { CircularProgressBaseProps, CircularProgressProps } from './index';

// Keeps Jest from complaining about an empty test suite when this file is
// picked up by the test runner.
it('exports CircularProgressProps and CircularProgressBaseProps types', () => {
  const props: CircularProgressProps = { value: 50 };
  const baseProps: CircularProgressBaseProps = { value: 50 };
  expect(props.value).toBe(50);
  expect(baseProps.value).toBe(50);
});
