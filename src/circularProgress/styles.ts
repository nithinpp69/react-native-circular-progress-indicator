import type { TextStyle } from 'react-native';
import { StyleSheet } from 'react-native';

type StyleProps = {
  radius: number;
  progressValueColor?: string;
  progressValueFontSize?: number;
  activeStrokeColor?: string;
  titleColor?: string;
  titleFontSize?: number;
  showProgressValue?: boolean;
  subtitleColor?: string;
  subtitleFontSize?: number;
  rotation: number;
};

// Builds a style object with only the keys an explicit prop (e.g.
// `titleColor`) actually sets, so it can sit on top of the user's own
// `*Style` prop in a style array and override just those keys -- any
// non-conflicting key the user set (e.g. `fontFamily`, #115) survives.
const fromExplicitProps = (color?: string, fontSize?: number): TextStyle => ({
  ...(color != null ? { color } : {}),
  ...(fontSize != null ? { fontSize } : {}),
});

const styles = (props: StyleProps) => {
  return StyleSheet.create({
    container: {
      width: props.radius * 2,
      height: props.radius * 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    valueContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    valueContainerRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    affixShrink: {
      flexShrink: 1,
    },
    // Unconstrained, invisible host for measuring the value row ('shrink').
    measureHost: {
      position: 'absolute',
      left: 0,
      top: 0,
      width: 100000,
      flexDirection: 'row',
      alignItems: 'flex-start',
      opacity: 0,
    },
    // Matches the animated value's digits (see progressValue styles).
    tabular: {
      fontVariant: ['tabular-nums'],
    },
    rotatingContainer: {
      transform: [{ rotate: `${props.rotation}deg` }],
    },
    input: {
      fontWeight: 'bold',
      textAlign: 'center',
      // #128: vertically center the value/prefix/suffix text.
      padding: 0,
      includeFontPadding: false,
      textAlignVertical: 'center',
      color: props.activeStrokeColor,
      fontSize: props.radius / 2,
    },
    fromProps: fromExplicitProps(
      props.progressValueColor,
      props.progressValueFontSize
    ),
    title: {
      textAlign: 'center',
      marginTop: props.showProgressValue ? props.radius * 0.05 : 0,
    },
    titleBase: {
      color: props.activeStrokeColor,
      fontSize: props.radius / 4,
    },
    titleFromProps: fromExplicitProps(props.titleColor, props.titleFontSize),
    subtitleBase: {
      color: props.activeStrokeColor,
      fontSize: props.radius / 5,
    },
    subtitleFromProps: fromExplicitProps(
      props.subtitleColor,
      props.subtitleFontSize
    ),
  });
};

export default styles;
