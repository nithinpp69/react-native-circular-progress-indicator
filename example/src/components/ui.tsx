import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Slider from '@react-native-community/slider';

import { colors, radii } from '../theme';

export function Card({
  children,
  style,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.pressed,
          style,
        ]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.segmented, style]}>
      {options.map(option => (
        <Pressable
          key={option}
          onPress={() => onChange(option)}
          style={[styles.segment, option === value && styles.segmentOn]}>
          <Text style={[styles.segmentText, option === value && styles.textOn]}>
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Chips<T extends string>({
  options,
  value,
  onChange,
  fill,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  /** One row of equal-width chips instead of wrapping. */
  fill?: boolean;
}) {
  return (
    <View style={[styles.chips, fill && styles.chipsFill]}>
      {options.map(option => (
        <Pressable
          key={option}
          onPress={() => onChange(option)}
          style={[
            styles.chip,
            fill && styles.chipFill,
            option === value && styles.chipOn,
          ]}>
          <Text style={[styles.chipText, option === value && styles.textOn]}>
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Button({
  label,
  onPress,
  primary,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.buttonPrimary,
        pressed && styles.pressed,
      ]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowControl}>{children}</View>
    </View>
  );
}

export function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = v => `${v}`,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <Row label={label}>
      <Slider
        style={styles.slider}
        value={value}
        minimumValue={min}
        maximumValue={max}
        step={step}
        onValueChange={onChange}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor={colors.raisedActive}
        thumbTintColor={colors.text}
      />
      <Text style={styles.readout}>{format(value)}</Text>
    </Row>
  );
}

export function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <Row label={label}>
      <Pressable
        onPress={() => onChange(!value)}
        style={[styles.toggle, value && styles.toggleOn]}
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </Pressable>
    </Row>
  );
}

export function OptionRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <Row label={label}>
      <Segmented
        options={options}
        value={value}
        onChange={onChange}
        style={styles.inlineSegmented}
      />
    </Row>
  );
}

export function SwatchRow({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  options: readonly (string | null)[];
  onChange: (v: string | null) => void;
}) {
  return (
    <View style={styles.swatchBlock}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.swatches}>
        {options.map(option => (
          <Pressable
            key={`${option}`}
            onPress={() => onChange(option)}
            accessibilityLabel={`${label} ${option ?? 'none'}`}
            style={[styles.swatchRing, option === value && styles.swatchOn]}>
            <View
              style={[
                styles.swatch,
                option === null || option === 'transparent'
                  ? styles.swatchEmpty
                  : { backgroundColor: option },
              ]}>
              {option === null || option === 'transparent' ? (
                <Text style={styles.swatchSlash}>/</Text>
              ) : null}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function TextRow({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <Row label={label}>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textDim}
        style={styles.textInput}
        autoCorrect={false}
        autoCapitalize="none"
      />
    </Row>
  );
}

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radii.card,
    padding: 14,
  },
  pressed: { opacity: 0.75 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.raised,
    borderRadius: radii.control,
    padding: 3,
  },
  inlineSegmented: { flex: 1 },
  segment: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentOn: { backgroundColor: colors.raisedActive },
  segmentText: { color: colors.textDim, fontWeight: '600', fontSize: 13 },
  textOn: { color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: radii.pill,
    backgroundColor: colors.raised,
  },
  chipsFill: { flexWrap: 'nowrap', gap: 6 },
  chipFill: { flex: 1, paddingHorizontal: 0, alignItems: 'center' },
  chipOn: { backgroundColor: colors.accent },
  chipText: { color: colors.textDim, fontWeight: '600', fontSize: 13 },
  button: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: radii.control,
    backgroundColor: colors.raisedActive,
  },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonText: { color: colors.text, fontWeight: '700', fontSize: 13 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorder,
    gap: 10,
  },
  rowLabel: { color: colors.textDim, fontSize: 13, width: 128 },
  rowControl: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  slider: { flex: 1, height: 32 },
  readout: {
    color: colors.text,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    width: 58,
    textAlign: 'right',
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.raisedActive,
    padding: 3,
  },
  toggleOn: { backgroundColor: colors.neonGreen },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  knobOn: { transform: [{ translateX: 18 }] },
  swatchBlock: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorder,
    gap: 8,
  },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  swatchRing: {
    padding: 1,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchOn: { borderColor: colors.text },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchEmpty: { borderWidth: 1, borderColor: colors.textDim },
  swatchSlash: { color: colors.textDim, fontSize: 14, fontWeight: '700' },
  textInput: {
    flex: 1,
    color: colors.text,
    backgroundColor: colors.raised,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
  },
});
