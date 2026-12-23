import type React from 'react';
import type { TextInputProps, TextStyle } from 'react-native';
import type { AnimatedProps, SharedValue } from 'react-native-reanimated';
import type { CircleProps } from 'react-native-svg';

type StrokeLineCapType = 'butt' | 'round' | 'square';

type DashedStrokeConfigType = {
  /**
   * The total number of dashes to draw.
   */
  count: number;
  /**
   * The width of each dash.
   */
  width: number;
};

type CircleGradientProps = {
  /**
   * active progress circle color. Use this to change the
   * color of the progress ring.
   *
   * @default '#2ecc71'
   */
  activeStrokeColor?: string;
  /**
   * active progress secondary color. Use this to provide a
   * gradient effect. The circle will be drawn with gradient
   * activeStrokeColor and activeStrokeSecondaryColor.
   *
   * @default null
   */
  activeStrokeSecondaryColor?: string | null;
};

interface CircleGradientComponentProps extends CircleGradientProps {
  /**
   * Unique svg element id for this instance's `<LinearGradient>`,
   * generated per `CircularProgress` instance (see `useSvgId`) so
   * multiple instances rendered in the same tree never share (or
   * clobber) one another's gradient definition.
   */
  id: string;
}

interface DashedCircleProps {
  /**
   * Unique svg element id for this instance's `<Mask>`, generated per
   * `CircularProgress` instance (see `useSvgId`) so multiple instances
   * rendered in the same tree never share (or clobber) one another's
   * dash mask.
   */
  id: string;
  circleCircumference: number;
  /** Visible arc in degrees (see `arcSweepAngle`). */
  sweep?: number;
  strokeWidth: number;
  circleRadius: number;
  dashedStrokeConfig?: DashedStrokeConfigType;
}

type StrokeColorConfigType = {
  value: number;
  color: string;
};

type EllipsizeMode = 'head' | 'middle' | 'tail' | 'clip';

type EllipsizeConfigType = {
  /**
   * How the value prefix/suffix are truncated when the value row is too wide
   * (only with `valueOverflow: 'ellipsize'`; the number itself never is).
   * @default 'middle'
   */
  value?: EllipsizeMode;
  /** @default 'middle' */
  title?: EllipsizeMode;
  /** @default 'middle' */
  subtitle?: EllipsizeMode;
  /**
   * What to do when the value row (prefix + number + suffix) is wider than
   * the circle: `'ellipsize'` truncates the prefix/suffix, `'shrink'` scales
   * the whole row down to fit.
   * @default 'ellipsize'
   */
  valueOverflow?: 'ellipsize' | 'shrink';
};

type ThumbConfigType = {
  /**
   * Diameter of the thumb.
   * @default 1.6 x the larger stroke width
   */
  size?: number;
  /**
   * Fill color of the default knob.
   * @default '#ffffff'
   */
  color?: string;
  /**
   * Border color of the default knob.
   * @default the current stroke color (follows `strokeColorConfig`)
   */
  borderColor?: string;
  /**
   * Border width of the default knob.
   * @default 2
   */
  borderWidth?: number;
};

interface BaseProgressCircleProps extends CircleGradientProps {
  /**
   * progress circle background color. Use this to
   * change the background color of the progress circle.
   *
   * @default 'transparent'
   */
  circleBackgroundColor?: string;
  /**
   * progress circle radius. This is useful if you want
   * to adjust the size of the progress circle.
   *
   * @default 60
   */
  radius?: number;
  /**
   * progress stroke line cap.
   *
   * Ignored (treated as `'butt'`) whenever `dashedStrokeConfig` is active:
   * a `round` cap on the active circle bleeds past the progress tip and
   * the arc's start point, which would otherwise bridge the dash gaps
   * near max value. See #123.
   */
  strokeLinecap?: StrokeLineCapType;
  /**
   * inactive progress circle color. Use this to change
   * the color of inactive circle.
   *
   * @default 'rgba(0,0,0,0.3)'
   */
  inActiveStrokeColor?: string;
  /**
   * inactive progress circle opacity value. This is useful if
   * you want to change the opacity of the inactive circle.
   *
   * @default 1
   */
  inActiveStrokeOpacity?: number;
  /**
   * active progress circle stroke width. Use this to change the
   * stroke width of the active progress circle.
   *
   * @default 10
   */
  activeStrokeWidth?: number;
  /**
   * inactive progress circle stroke width. Use this to change the
   * stroke width of the inactive progress circle.
   *
   * @default 10
   */
  inActiveStrokeWidth?: number;
  /**
   * This is useful if you want to display the progress circle as dashed lines.
   * The dashed stroke count and stroke width can be customized.
   * Based on these values and the radius of the circle,
   * the dash gap between each dashes will be calculated automatically.
   */
  dashedStrokeConfig?: DashedStrokeConfigType;
  /**
   * This is useful if you want to animate the progress circle stroke color
   * based on the animation value. The stroke color config accepts an array
   * of color & value object. You can define a specific color for a
   * specific value and the component will animate the color based on the
   * current animated value.
   * It is important to note that when this is used, the strokeColorConfig
   * will take precedence over the activeStrokeColor and the
   * activeStrokeSecondaryColor props.
   */
  strokeColorConfig?: StrokeColorConfigType[];
}

interface ProgressCircleProps extends BaseProgressCircleProps {
  /** Animated arc props (animated components). */
  animatedCircleProps?: AnimatedProps<CircleProps>;
  /** Final arc for the static components; replaces `animatedCircleProps`. */
  staticProgress?: { strokeDashoffset: number; stroke?: string };
  arcSweepAngle?: number;
  clockwise?: boolean;
}

interface BaseCircularProgressProps extends BaseProgressCircleProps {
  /**
   * How much of the circle the ring covers, in degrees (0-360). Less than
   * 360 draws a gauge-style arc with its gap centered at the bottom; combine
   * with `rotation` to move the gap (e.g. 180 + rotation 180 = a half ring
   * opening upward). The track, progress, dashes and thumb all follow the arc.
   * @default 360
   */
  arcSweepAngle?: number;
  /**
   * Show a thumb (knob) at the tip of the progress arc. Pass `{}` for the
   * default knob, or customize its size and colors. Display-only.
   */
  thumbConfig?: ThumbConfigType;
  /**
   * Render custom content (icon, emoji, avatar...) at the tip of the progress
   * arc instead of the default knob. Centered on the tip and kept upright;
   * `thumbConfig.size` sets the box it is centered in.
   */
  renderThumb?: () => React.ReactNode;
  /**
   * progress percentage of the circle. Any change in
   * this value will trigger the animation.
   */
  value: number;
  /**
   * initial progress value. This is useful if you want to
   * use the progress circle as a countdown timer. This will
   * set the initial value of the animation value and will gradually
   * animate to the value of the value prop.
   *
   * @default 0
   */
  initialValue?: number;
  /**
   * progress animation duration. Use this to control the
   * duration of the progress animation.
   *
   * @default 500
   */
  duration?: number;
  /**
   * progress animation delay. Use this to provide a delay
   * to the progress animation. The animation will start after
   * the delay. Accepts a number in milliseconds.
   *
   * @default 0
   */
  delay?: number;
  /**
   * progress maximum value. The percentage calculation is
   * based on the maximum value provided.
   *
   * @default 100
   */
  maxValue?: number;
  /**
   * callback when animation is completed. This is useful if
   * you want to trigger an action after the animation is completed.
   */
  onAnimationComplete?: () => void;
  /**
   * change direction of progress ring. By default the progress
   * ring will be drawn clockwise. If you want to draw the progress
   * ring counter clockwise, set this to false.
   *
   * @default true
   */
  clockwise?: boolean;
  /**
   * Use this to render the progress circle initially without any animation.
   * This will by default pause the progress animation and the progress will
   * be kept at `initialValue`.
   * The component can be animated again by calling the `reAnimate` or `play`
   * function.
   *
   * @default false
   */
  startInPausedState?: boolean;
  /**
   * rotate the progress ring by this value. Accepts a number from -360 to 360.
   *
   * @default 0
   */
  rotation?: number;
}

interface CircularProgressBaseProps extends BaseCircularProgressProps {
  /**
   * custom child component for circular progress. This is
   * useful if you want to add a custom component to be
   * displayed inside the circular progress bar.
   */
  children?: React.ReactNode;
}

interface CircularProgressProps extends BaseCircularProgressProps {
  /**
   * Truncation of the value prefix/suffix, title and subtitle, and how an
   * over-wide value row is fitted. All text is kept inside the circle; every
   * field defaults to `'middle'` ellipsis.
   */
  ellipsizeConfig?: EllipsizeConfigType;
  /**
   * title to display below the progress value. This
   * is useful if you want to display a title below the
   * progress value.
   *
   * @default ''
   */
  title?: string;
  /**
   * title text style. Use this props to customize the
   * title text style.
   *
   * @default {}
   */
  titleStyle?: TextStyle;
  /**
   * title text color. Use this to change the color of the
   * title text. If not provided, the active stroke color or
   * the color from title style will be used.
   *
   * @default null
   */
  titleColor?: string;
  /**
   * title text font size. Use this to change the font size
   * of the title text. If not provided, the font size from title
   * style  or a value calculated from the circle radius will be used.
   */
  titleFontSize?: number;
  /**
   * progress value text color. Use this to change the color of
   * the progress value text. If not provided, the active stroke color
   * or the color from progress value style style will be used.
   */
  progressValueColor?: string;
  /**
   * progress value text style. Use this props to customize the
   * progress value text style.
   *
   * @default {}
   */
  progressValueStyle?: TextStyle;
  /**
   * progress value text font size. Use this to change the font size
   * of the progress value text. If not provided, the font size from
   * progress value style or a value calculated from the circle radius
   * will be used.
   */
  progressValueFontSize?: number;
  /**
   * prefix value. This is useful if you want to display a prefix
   * value before the progress value.
   *
   * @default ''
   */
  valuePrefix?: string;
  /**
   * suffix value. Use this to display a suffix value after the
   * progress value.
   *
   * @default ''
   */
  valueSuffix?: string;
  /**
   * show or hide the progress text value. This is useful if you
   * want to hide the progress value text.
   *
   * @default true
   */
  showProgressValue?: boolean;
  /**
   * subtitle text value. Use this to display a subtitle below
   * the progress value.
   *
   * @default ''
   */
  subtitle?: string;
  /**
   * subtitle text style. Use this props to customize the
   * subtitle text style.
   *
   * @default {}
   */
  subtitleStyle?: TextStyle;
  /**
   * subtitle text color. Use this to change the color of the
   * subtitle text. If not provided, the active stroke color or
   * the color from subtitle style or the active stroke color
   * will be used.
   */
  subtitleColor?: string;
  /**
   * subtitle text font size. Use this to change the font size
   * of the subtitle text. If not provided, the font size from
   * subtitle style or a value calculated from the circle radius
   * will be used.
   */
  subtitleFontSize?: number;
  /**
   * function to format the progress value.
   * By default, the value is rounded to the nearest integer.
   * Make sure to define it as a worklet function.
   * https://docs.swmansion.com/react-native-worklets/
   */
  progressFormatter?: (v: number) => number | string;
  /**
   * specifies whether fonts should scale to respect Text Size
   * accessibility settings. Pass false to disable automatic text
   * scaling.
   */
  allowFontScaling?: boolean;
  /**
   * custom styling to value prefix.
   * Use this to customize the styling of the value prefix.
   * If not provided, the progress value style/colors will be used.
   *
   * * @default {}
   */
  valuePrefixStyle?: TextStyle;
  /**
   * custom styling to value suffix.
   * Use this to customize the styling of the value suffix.
   * If not provided, the progress value style/colors will be used.
   *
   * * @default {}
   */
  valueSuffixStyle?: TextStyle;
}

type StaticOmitted =
  | 'initialValue'
  | 'duration'
  | 'delay'
  | 'startInPausedState'
  | 'onAnimationComplete';

/** Props of `StaticCircularProgressBase`: no animation props, no ref. */
type StaticCircularProgressBaseProps = Omit<
  CircularProgressBaseProps,
  StaticOmitted
>;

/** Props of `StaticCircularProgress`: no animation props, no ref. */
type StaticCircularProgressProps = Omit<CircularProgressProps, StaticOmitted>;

type ProgressValueProps = {
  initialValue: number;
  radius?: number;
  activeStrokeColor?: string;
  progressValueColor?: string;
  progressValueStyle?: TextStyle;
  progressValueFontSize?: number;
  progressValue: SharedValue<string>;
  animatedTextProps: AnimatedProps<TextInputProps>;
  allowFontScaling?: boolean;
  /**
   * Widest label the value will show; sizes the value box so the animated
   * text never has to grow mid-animation. Defaults to `initialValue`.
   */
  sizerText?: string;
  /**
   * Horizontal alignment of the value inside its reserved box, so a shorter
   * number hugs an adjacent prefix/suffix. Defaults to `'center'`.
   */
  valueAlign?: 'left' | 'center' | 'right';
};

type ProgressRef = {
  /**
   * Use this to play the animation once  the animation is paused.
   */
  play: () => void;
  /**
   * Use this to pause the animation.
   */
  pause: () => void;
  /**
   * Use this to replay the animation.
   */
  reAnimate: () => void;
};

export type {
  CircleGradientProps,
  CircleGradientComponentProps,
  ProgressCircleProps,
  CircularProgressBaseProps,
  CircularProgressProps,
  DashedCircleProps,
  DashedStrokeConfigType,
  ProgressValueProps,
  StrokeColorConfigType,
  ThumbConfigType,
  EllipsizeConfigType,
  EllipsizeMode,
  StaticCircularProgressProps,
  StaticCircularProgressBaseProps,
  ProgressRef,
};
