// implementation reference from
// https://github.com/wcandillon/react-native-redash/blob/master/src/ReText.tsx
// and https://github.com/coinjar/react-native-wagmi-charts/
// blob/master/src/components/AnimatedText.tsx for web compatibility

import React, { useMemo, useRef } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedReaction } from 'react-native-reanimated';

import COLORS from '../../utils/colors';
import type { ProgressValueProps } from '../../types';

import styles from './styles';

const AnimatedInput = Animated.createAnimatedComponent(TextInput);

const ProgressValue: React.FC<ProgressValueProps> = ({
  initialValue = 0,
  radius = 60,
  activeStrokeColor = COLORS.GREEN,
  progressValueColor,
  progressValueStyle = {},
  progressValueFontSize,
  progressValue,
  animatedTextProps,
  allowFontScaling = true,
  sizerText,
  valueAlign = 'center',
}: ProgressValueProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inputRef = useRef<any>(null);

  // Web only: write the text straight to the DOM input. Off web,
  // `animatedProps` drives the native `TextInput` instead, so the reaction
  // gets `null` rather than the ref: native copies a worklet's closure to the
  // UI runtime, and a ref holding a host element can't be copied (Worklets
  // warns once per instance). The hook itself is always called.
  const webInputRef = Platform.OS === 'web' ? inputRef : null;
  useAnimatedReaction(
    () => {
      return progressValue.value;
    },
    (data, prevData) => {
      if (webInputRef && data !== prevData && webInputRef.current) {
        webInputRef.current.value = data;
      }
    }
  );

  const styleProps = useMemo(
    () => ({
      radius,
      progressValueColor,
      progressValueFontSize,
      activeStrokeColor,
    }),
    [radius, progressValueColor, progressValueFontSize, activeStrokeColor]
  );

  const computedStyles = useMemo(() => styles(styleProps), [styleProps]);

  const textStyle = [
    computedStyles.input,
    { textAlign: valueAlign },
    progressValueStyle,
    computedStyles.fromProps,
  ];

  // #126: a content-sized TextInput is measured from a copy of its text that
  // the native view updates asynchronously, so per-frame `text` updates outrun
  // its layout and digits get clipped. The hidden sizer reserves the widest
  // label's box; the input is laid over it and never needs to resize.
  return (
    // Never shrinks: the number keeps its reserved width; affixes give way.
    <View testID="progress-value-box" style={computedStyles.box}>
      <Text
        testID="progress-value-sizer"
        style={[textStyle, computedStyles.sizer]}
        allowFontScaling={allowFontScaling}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        {sizerText ?? `${initialValue}`}
      </Text>
      <AnimatedInput
        testID="progress-value-text"
        ref={inputRef}
        underlineColorAndroid={COLORS.TRANSPARENT}
        editable={false}
        defaultValue={`${initialValue}`}
        style={[textStyle, StyleSheet.absoluteFill]}
        // Reanimated 4's AnimatedComponent prop types expect its newer
        // CSS-animation-flavoured `animatedProps` shape; the plain object
        // returned by `useAnimatedProps` (and threaded through our own
        // `AnimatedProps<TextInputProps>` prop contract) is handled correctly
        // at runtime but doesn't structurally match that type.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        animatedProps={animatedTextProps as any}
        allowFontScaling={allowFontScaling}
      />
    </View>
  );
};

export default ProgressValue;
