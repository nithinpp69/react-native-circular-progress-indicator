import CircularProgress from './circularProgress';
import CircularProgressBase from './circularProgressBase';
import StaticCircularProgress from './staticCircularProgress';
import StaticCircularProgressBase from './staticCircularProgressBase';
import type {
  DashedStrokeConfigType,
  StrokeColorConfigType,
  ThumbConfigType,
  EllipsizeConfigType,
  EllipsizeMode,
  StaticCircularProgressProps,
  StaticCircularProgressBaseProps,
  ProgressRef,
  CircularProgressProps,
  CircularProgressBaseProps,
} from './types';

export default CircularProgress;
export {
  CircularProgressBase,
  StaticCircularProgress,
  StaticCircularProgressBase,
};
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
  StaticCircularProgressProps,
  StaticCircularProgressBaseProps,
  ProgressRef,
  CircularProgressProps,
  CircularProgressBaseProps,
};
