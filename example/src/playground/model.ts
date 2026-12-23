import React from 'react';
import { Text } from 'react-native';
import type { StrokeColorConfigType } from 'react-native-circular-progress-indicator';

import { colors, mono } from '../theme';

export type Linecap = 'round' | 'butt' | 'square';
export type FormatterKey = 'round' | 'decimal' | 'pad' | 'clock';
export type ColorConfigKey = 'none' | 'traffic' | 'neon';
export type FontKey = 'system' | 'mono' | 'light';
export type ComponentKey = 'CircularProgress' | 'CircularProgressBase';
export type ThumbKey = 'none' | 'knob' | 'emoji';
export type EllipsizeKey = 'head' | 'middle' | 'tail' | 'clip';
export type OverflowKey = 'ellipsize' | 'shrink';

export type PlaygroundState = {
  component: ComponentKey;
  // Value & animation
  value: number;
  initialValue: number;
  maxValue: number;
  duration: number;
  delay: number;
  clockwise: boolean;
  rotation: number;
  arcSweepAngle: number;
  startInPausedState: boolean;
  // Stroke
  radius: number;
  activeStrokeWidth: number;
  inActiveStrokeWidth: number;
  strokeLinecap: Linecap;
  inActiveStrokeOpacity: number;
  // Color
  activeStrokeColor: string;
  activeStrokeSecondaryColor: string | null;
  inActiveStrokeColor: string;
  circleBackgroundColor: string;
  strokeColorConfig: ColorConfigKey;
  // Thumb
  thumb: ThumbKey;
  thumbSize: number; // 0 = library default (1.6 x stroke width)
  // Dash
  dashCount: number;
  dashWidth: number;
  // Text
  showProgressValue: boolean;
  valuePrefix: string;
  valueSuffix: string;
  title: string;
  subtitle: string;
  progressValueFontSize: number; // 0 = library default (radius / 2)
  titleFontSize: number; // 0 = default
  subtitleFontSize: number; // 0 = default
  progressValueColor: string | null;
  titleColor: string | null;
  subtitleColor: string | null;
  formatter: FormatterKey;
  font: FontKey;
  smallAffixes: boolean;
  italicTitle: boolean;
  spacedSubtitle: boolean;
  allowFontScaling: boolean;
  ellipsizeValue: EllipsizeKey;
  ellipsizeTitle: EllipsizeKey;
  ellipsizeSubtitle: EllipsizeKey;
  valueOverflow: OverflowKey;
};

export const initialState: PlaygroundState = {
  component: 'CircularProgress',
  value: 67,
  initialValue: 0,
  maxValue: 100,
  duration: 1200,
  delay: 0,
  clockwise: true,
  rotation: 0,
  arcSweepAngle: 360,
  startInPausedState: false,
  radius: 90,
  activeStrokeWidth: 14,
  inActiveStrokeWidth: 14,
  strokeLinecap: 'round',
  inActiveStrokeOpacity: 1,
  activeStrokeColor: colors.neonPink,
  activeStrokeSecondaryColor: colors.accent,
  inActiveStrokeColor: colors.track,
  circleBackgroundColor: 'transparent',
  strokeColorConfig: 'none',
  thumb: 'none',
  thumbSize: 0,
  dashCount: 0,
  dashWidth: 0,
  showProgressValue: true,
  valuePrefix: '',
  valueSuffix: '%',
  title: '',
  subtitle: '',
  progressValueFontSize: 0,
  titleFontSize: 0,
  subtitleFontSize: 0,
  progressValueColor: '#ffffff',
  titleColor: null,
  subtitleColor: null,
  formatter: 'round',
  font: 'system',
  smallAffixes: false,
  italicTitle: false,
  spacedSubtitle: false,
  allowFontScaling: true,
  ellipsizeValue: 'middle',
  ellipsizeTitle: 'middle',
  ellipsizeSubtitle: 'middle',
  valueOverflow: 'ellipsize',
};

/** The library's own defaults — the generated code omits props equal to these. */
const libraryDefaults: Partial<Record<string, unknown>> = {
  initialValue: 0,
  maxValue: 100,
  duration: 500,
  delay: 0,
  clockwise: true,
  rotation: 0,
  arcSweepAngle: 360,
  startInPausedState: false,
  radius: 60,
  activeStrokeWidth: 10,
  inActiveStrokeWidth: 10,
  strokeLinecap: 'round',
  inActiveStrokeOpacity: 1,
  activeStrokeColor: '#2ecc71',
  activeStrokeSecondaryColor: null,
  inActiveStrokeColor: 'rgba(0,0,0,0.3)',
  circleBackgroundColor: 'transparent',
  showProgressValue: true,
  valuePrefix: '',
  valueSuffix: '',
  title: '',
  subtitle: '',
  allowFontScaling: true,
};

export const formatters: Record<
  FormatterKey,
  { label: string; fn: (v: number) => string | number; source: string }
> = {
  round: {
    label: 'Round',
    fn: (v: number) => {
      'worklet';
      return Math.round(v);
    },
    source: '',
  },
  decimal: {
    label: '1 dp',
    fn: (v: number) => {
      'worklet';
      return v.toFixed(1);
    },
    source: `(v: number) => {\n  'worklet';\n  return v.toFixed(1);\n}`,
  },
  pad: {
    label: 'Pad',
    fn: (v: number) => {
      'worklet';
      const n = Math.round(v);
      return n < 10 ? `0${n}` : `${n}`;
    },
    source: `(v: number) => {\n  'worklet';\n  const n = Math.round(v);\n  return n < 10 ? \`0\${n}\` : \`\${n}\`;\n}`,
  },
  clock: {
    label: 'm:ss',
    fn: (v: number) => {
      'worklet';
      const s = Math.max(0, Math.round(v));
      return `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;
    },
    source: `(v: number) => {\n  'worklet';\n  const s = Math.max(0, Math.round(v));\n  return \`\${Math.floor(s / 60)}:\${s % 60 < 10 ? '0' : ''}\${s % 60}\`;\n}`,
  },
};

export const colorConfigs: Record<
  ColorConfigKey,
  StrokeColorConfigType[] | undefined
> = {
  none: undefined,
  traffic: [
    { value: 0, color: colors.neonRed },
    { value: 50, color: colors.neonYellow },
    { value: 100, color: colors.neonGreen },
  ],
  neon: [
    { value: 0, color: colors.neonBlue },
    { value: 100, color: colors.neonPink },
  ],
};

export const fonts: Record<
  FontKey,
  { fontFamily?: string; fontWeight?: '200' | '800' }
> = {
  system: {},
  mono: { fontFamily: mono },
  light: { fontWeight: '200' },
};

/** Custom thumb used by the playground's "emoji" option. */
export function renderEmojiThumb() {
  return React.createElement(Text, { style: { fontSize: 20 } }, '🚀');
}

/** Props object passed to the component, derived from playground state. */
export function toProps(s: PlaygroundState) {
  const font = fonts[s.font];
  const base = {
    value: s.value,
    initialValue: s.initialValue,
    maxValue: s.maxValue,
    duration: s.duration,
    delay: s.delay,
    clockwise: s.clockwise,
    rotation: s.rotation,
    arcSweepAngle: s.arcSweepAngle,
    startInPausedState: s.startInPausedState,
    radius: s.radius,
    activeStrokeWidth: s.activeStrokeWidth,
    inActiveStrokeWidth: s.inActiveStrokeWidth,
    strokeLinecap: s.strokeLinecap,
    inActiveStrokeOpacity: s.inActiveStrokeOpacity,
    activeStrokeColor: s.activeStrokeColor,
    activeStrokeSecondaryColor: s.activeStrokeSecondaryColor,
    inActiveStrokeColor: s.inActiveStrokeColor,
    circleBackgroundColor: s.circleBackgroundColor,
    strokeColorConfig: colorConfigs[s.strokeColorConfig],
    dashedStrokeConfig:
      s.dashCount > 0 && s.dashWidth > 0
        ? { count: s.dashCount, width: s.dashWidth }
        : undefined,
    thumbConfig:
      s.thumb === 'none'
        ? undefined
        : s.thumbSize > 0
          ? { size: s.thumbSize }
          : {},
    renderThumb: s.thumb === 'emoji' ? renderEmojiThumb : undefined,
  };
  if (s.component === 'CircularProgressBase') {
    return base;
  }
  return {
    ...base,
    showProgressValue: s.showProgressValue,
    valuePrefix: s.valuePrefix,
    valueSuffix: s.valueSuffix,
    title: s.title,
    subtitle: s.subtitle,
    progressValueFontSize: s.progressValueFontSize || undefined,
    titleFontSize: s.titleFontSize || undefined,
    subtitleFontSize: s.subtitleFontSize || undefined,
    progressValueColor: s.progressValueColor ?? undefined,
    titleColor: s.titleColor ?? undefined,
    subtitleColor: s.subtitleColor ?? undefined,
    progressFormatter: formatters[s.formatter].fn,
    progressValueStyle: Object.keys(font).length ? font : undefined,
    valuePrefixStyle: s.smallAffixes ? { fontSize: s.radius / 4 } : undefined,
    valueSuffixStyle: s.smallAffixes ? { fontSize: s.radius / 4 } : undefined,
    titleStyle: s.italicTitle ? { fontStyle: 'italic' as const } : undefined,
    subtitleStyle: s.spacedSubtitle ? { letterSpacing: 2 } : undefined,
    allowFontScaling: s.allowFontScaling,
    ellipsizeConfig: ellipsizeConfigOf(s),
  };
}

/** Only the ellipsize keys that differ from the library defaults. */
function ellipsizeConfigOf(s: PlaygroundState) {
  const config = {
    ...(s.ellipsizeValue !== 'middle' ? { value: s.ellipsizeValue } : {}),
    ...(s.ellipsizeTitle !== 'middle' ? { title: s.ellipsizeTitle } : {}),
    ...(s.ellipsizeSubtitle !== 'middle'
      ? { subtitle: s.ellipsizeSubtitle }
      : {}),
    ...(s.valueOverflow !== 'ellipsize'
      ? { valueOverflow: s.valueOverflow }
      : {}),
  };
  return Object.keys(config).length ? config : undefined;
}

const literal = (v: unknown): string => {
  if (typeof v === 'string') {
    return `"${v}"`;
  }
  return `{${JSON.stringify(v)}}`;
};

/** JSX for the current state, listing only props that differ from the library defaults. */
export function toCode(s: PlaygroundState): string {
  const props = toProps(s) as Record<string, unknown>;
  const lines: string[] = [];
  const preamble: string[] = [];
  for (const [key, val] of Object.entries(props)) {
    if (val === undefined) {
      continue;
    }
    if (key in libraryDefaults && libraryDefaults[key] === val) {
      continue;
    }
    if (key === 'progressFormatter') {
      const { source } = formatters[s.formatter];
      if (source) {
        preamble.push(`const formatter = ${source};\n`);
        lines.push('  progressFormatter={formatter}');
      }
      continue;
    }
    if (key === 'renderThumb') {
      lines.push(
        '  renderThumb={() => <Text style={{ fontSize: 20 }}>🚀</Text>}'
      );
      continue;
    }
    if (key === 'progressValueStyle' && s.font === 'mono') {
      lines.push(
        "  progressValueStyle={{ fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) }}"
      );
      continue;
    }
    if (val !== null && typeof val === 'object') {
      lines.push(
        `  ${key}={${JSON.stringify(val).replace(/"(\w+)":/g, '$1: ')}}`
      );
      continue;
    }
    lines.push(`  ${key}=${literal(val)}`);
  }
  const tag = s.component;
  const body =
    tag === 'CircularProgressBase'
      ? `<${tag}\n${lines.join('\n')}>\n  {/* your content */}\n</${tag}>`
      : `<${tag}\n${lines.join('\n')}\n/>`;
  return preamble.join('\n') + body;
}

/** Changing these needs a remount to take effect (initial-only props). */
export const remountKey = (s: PlaygroundState) =>
  `${s.component}-${s.initialValue}-${s.startInPausedState}`;
