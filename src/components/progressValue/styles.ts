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
    ...(props.progressValueColor !== undefined
      ? { color: props.progressValueColor }
      : {}),
    ...(props.progressValueFontSize !== undefined
      ? { fontSize: props.progressValueFontSize }
      : {}),
  };

  return StyleSheet.create({
    input: {
      fontWeight: 'bold',
      textAlign: 'center',
      // #128: the animated TextInput needs these to vertically center its
      // text instead of leaving default platform line-height padding.
      padding: 0,
      includeFontPadding: false,
      textAlignVertical: 'center',
      color: props.activeStrokeColor,
      fontSize: props.radius / 2,
    },
    fromProps,
  });
};

export default styles;
