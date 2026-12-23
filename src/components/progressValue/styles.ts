import type { TextStyle } from 'react-native';
import { StyleSheet } from 'react-native';

type StyleProps = {
  radius: number;
  progressValueColor?: string;
  progressValueFontSize?: number;
  activeStrokeColor?: string;
};

const styles = (props: StyleProps) => {
  // Only populated with the keys an explicit prop actually sets, so it can
  // sit on top of the user's `progressValueStyle` in the style array and
  // override just those keys -- anything else from the user's style (e.g.
  // `fontFamily`, #115) survives untouched.
  const fromProps: TextStyle = {
    ...(props.progressValueColor != null
      ? { color: props.progressValueColor }
      : {}),
    ...(props.progressValueFontSize != null
      ? { fontSize: props.progressValueFontSize }
      : {}),
  };

  return StyleSheet.create({
    input: {
      fontWeight: 'bold',
      textAlign: 'center',
      // Equal-width digits keep the sizer's box valid for every label with
      // the same number of characters (#126).
      fontVariant: ['tabular-nums'],
      // #128: the animated TextInput needs these to vertically center its
      // text instead of leaving default platform line-height padding.
      padding: 0,
      includeFontPadding: false,
      textAlignVertical: 'center',
      color: props.activeStrokeColor,
      fontSize: props.radius / 2,
    },
    fromProps,
    sizer: {
      opacity: 0,
    },
    box: {
      flexShrink: 0,
    },
  });
};

export default styles;
