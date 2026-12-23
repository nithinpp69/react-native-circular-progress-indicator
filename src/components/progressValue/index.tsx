// implementation reference from
// https://github.com/wcandillon/react-native-redash/blob/master/src/ReText.tsx
// and https://github.com/coinjar/react-native-wagmi-charts/
// blob/master/src/components/AnimatedText.tsx for web compatibility

import React, { useMemo, useRef } from 'react';
import { TextInput, Platform } from 'react-native';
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
}: ProgressValueProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inputRef = useRef<any>(null);

  // Always call the hook (no conditional hook call / lint disable needed);
  // the reaction itself is a no-op off web, where `animatedProps` already
  // drives the native `TextInput` directly.
  useAnimatedReaction(
    () => {
      return progressValue.value;
    },
    (data, prevData) => {
      if (Platform.OS !== 'web') {
        return;
      }
      if (data !== prevData && inputRef.current) {
        inputRef.current.value = data;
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

  return (
    <AnimatedInput
      testID="progress-value-text"
      ref={inputRef}
      underlineColorAndroid={COLORS.TRANSPARENT}
      editable={false}
      defaultValue={`${initialValue}`}
      style={[
        computedStyles.input,
        progressValueStyle,
        computedStyles.fromProps,
      ]}
      // Reanimated 4's AnimatedComponent prop types expect its newer
      // CSS-animation-flavoured `animatedProps` shape; the plain object
      // returned by `useAnimatedProps` (and threaded through our own
      // `AnimatedProps<TextInputProps>` prop contract) is handled correctly
      // at runtime but doesn't structurally match that type.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      animatedProps={animatedTextProps as any}
      allowFontScaling={allowFontScaling}
    />
  );
};

export default ProgressValue;
