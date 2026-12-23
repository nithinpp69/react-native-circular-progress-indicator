import CircularProgress from './circularProgress';
import CircularProgressBase from './circularProgressBase';
import type {
  DashedStrokeConfigType,
  StrokeColorConfigType,
  ThumbConfigType,
  EllipsizeConfigType,
  EllipsizeMode,
  ProgressRef,
  CircularProgressProps,
  CircularProgressBaseProps,
} from './types';

export default CircularProgress;
export { CircularProgressBase };
/**
 * @deprecated Use CircularProgressBase. Removed in v6.
 */
const CircularProgressWithChild = CircularProgressBase;
export { CircularProgressWithChild };
export type {
  DashedStrokeConfigType,
  StrokeColorConfigType,
  ThumbConfigType,
  EllipsizeConfigType,
  EllipsizeMode,
  ProgressRef,
  CircularProgressProps,
  CircularProgressBaseProps,
};
