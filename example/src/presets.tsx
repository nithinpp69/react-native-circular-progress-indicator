import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { StyleSheet, Text } from 'react-native';
import CircularProgress, {
  CircularProgressBase,
} from 'react-native-circular-progress-indicator';
import type {
  ProgressRef,
  StrokeColorConfigType,
} from 'react-native-circular-progress-indicator';

import { colors } from './theme';

/** Every preset exposes `replay()` so cards and docs embeds can restart it. */
export type PresetHandle = { replay: () => void };
type PresetProps = { radius?: number };

const useReplay = (
  ref: React.ForwardedRef<PresetHandle>,
  rings: React.RefObject<ProgressRef | null>[]
) =>
  useImperativeHandle(ref, () => ({
    replay: () => rings.forEach(r => r.current?.reAnimate()),
  }));

export const formatClock = (v: number) => {
  'worklet';
  const s = Math.max(0, Math.round(v));
  return `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;
};

// 0-100 mapped onto a 4:10 track, as m:ss.
const formatTrack = (v: number) => {
  'worklet';
  const s = Math.round((Math.max(0, v) / 100) * 250);
  return `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;
};

const batteryColors: StrokeColorConfigType[] = [
  { value: 0, color: colors.neonRed },
  { value: 40, color: colors.neonYellow },
  { value: 100, color: colors.neonGreen },
];

const Default = forwardRef<PresetHandle, PresetProps>(
  ({ radius = 52 }, ref) => {
    const ring = useRef<ProgressRef>(null);
    useReplay(ref, [ring]);
    return (
      <CircularProgress
        ref={ring}
        value={70}
        radius={radius}
        duration={1400}
        activeStrokeColor={colors.neonGreen}
        inActiveStrokeColor={colors.track}
      />
    );
  }
);

const Gradient = forwardRef<PresetHandle, PresetProps>(
  ({ radius = 52 }, ref) => {
    const ring = useRef<ProgressRef>(null);
    useReplay(ref, [ring]);
    return (
      <CircularProgress
        ref={ring}
        value={82}
        radius={radius}
        valueSuffix="%"
        activeStrokeColor={colors.neonPink}
        activeStrokeSecondaryColor={colors.accent}
        inActiveStrokeColor={colors.track}
        progressValueColor="#c9b8ff"
        duration={1600}
      />
    );
  }
);

const Countdown = forwardRef<PresetHandle, PresetProps>(
  ({ radius = 52 }, ref) => {
    const ring = useRef<ProgressRef>(null);
    useReplay(ref, [ring]);
    return (
      <CircularProgress
        ref={ring}
        value={0}
        initialValue={30}
        maxValue={30}
        duration={30000}
        radius={radius}
        clockwise={false}
        dashedStrokeConfig={{ count: 40, width: 3 }}
        activeStrokeColor={colors.neonOrange}
        inActiveStrokeColor={colors.track}
        progressFormatter={formatClock}
        progressValueFontSize={radius * 0.42}
        // Loop the timer so it never sits at 0:00.
        onAnimationComplete={() =>
          setTimeout(() => ring.current?.reAnimate(), 1000)
        }
      />
    );
  }
);

const BaseChild = forwardRef<PresetHandle, PresetProps>(
  ({ radius = 52 }, ref) => {
    const ring = useRef<ProgressRef>(null);
    useReplay(ref, [ring]);
    return (
      <CircularProgressBase
        ref={ring}
        value={64}
        radius={radius}
        activeStrokeColor={colors.neonRed}
        inActiveStrokeColor={colors.track}
        activeStrokeWidth={12}
        inActiveStrokeWidth={12}
        duration={1500}>
        <Text style={[styles.heart, { fontSize: radius * 0.54 }]}>♥</Text>
        <Text style={[styles.bpm, { fontSize: radius * 0.23 }]}>128 bpm</Text>
      </CircularProgressBase>
    );
  }
);

const ActivityRings = forwardRef<PresetHandle, PresetProps>(
  ({ radius = 64 }, ref) => {
    const move = useRef<ProgressRef>(null);
    const exercise = useRef<ProgressRef>(null);
    const stand = useRef<ProgressRef>(null);
    useReplay(ref, [move, exercise, stand]);
    const width = radius * 0.2;
    const ring = {
      activeStrokeWidth: width,
      inActiveStrokeWidth: width,
      duration: 1600,
    };
    return (
      <CircularProgressBase
        {...ring}
        ref={move}
        value={78}
        radius={radius}
        activeStrokeColor={colors.neonRed}
        inActiveStrokeColor="#3a1420">
        <CircularProgressBase
          {...ring}
          ref={exercise}
          value={56}
          radius={radius - width - 3}
          delay={200}
          activeStrokeColor={colors.neonGreen}
          inActiveStrokeColor="#123222">
          <CircularProgressBase
            {...ring}
            ref={stand}
            value={90}
            radius={radius - 2 * (width + 3)}
            delay={400}
            activeStrokeColor={colors.neonBlue}
            inActiveStrokeColor="#10233f"
          />
        </CircularProgressBase>
      </CircularProgressBase>
    );
  }
);

const Battery = forwardRef<PresetHandle, PresetProps>(
  ({ radius = 64 }, ref) => {
    const ring = useRef<ProgressRef>(null);
    useReplay(ref, [ring]);
    // Drains and recharges so the stroke color visibly shifts.
    const [battery, setBattery] = useState(18);
    useEffect(() => {
      const id = setInterval(() => setBattery(b => (b < 50 ? 92 : 18)), 3500);
      return () => clearInterval(id);
    }, []);
    return (
      <CircularProgress
        ref={ring}
        value={battery}
        radius={radius}
        valueSuffix="%"
        title="Battery"
        strokeColorConfig={batteryColors}
        inActiveStrokeColor={colors.track}
        progressValueColor={colors.text}
        titleColor={colors.textDim}
        duration={1500}
      />
    );
  }
);

const Speed = forwardRef<PresetHandle, PresetProps>(({ radius = 52 }, ref) => {
  const ring = useRef<ProgressRef>(null);
  useReplay(ref, [ring]);
  return (
    <CircularProgress
      ref={ring}
      value={88}
      maxValue={160}
      radius={radius}
      arcSweepAngle={270}
      title="km/h"
      dashedStrokeConfig={{ count: 28, width: 5 }}
      activeStrokeColor={colors.neonBlue}
      activeStrokeSecondaryColor={colors.neonGreen}
      inActiveStrokeColor={colors.track}
      progressValueColor={colors.text}
      titleColor={colors.textDim}
      duration={1800}
    />
  );
});

const Download = forwardRef<PresetHandle, PresetProps>(
  ({ radius = 52 }, ref) => {
    const ring = useRef<ProgressRef>(null);
    useReplay(ref, [ring]);
    return (
      <CircularProgress
        ref={ring}
        value={47}
        radius={radius}
        valueSuffix="%"
        subtitle="of 1.2 GB"
        circleBackgroundColor={colors.raised}
        activeStrokeColor={colors.neonYellow}
        inActiveStrokeColor={colors.track}
        inActiveStrokeOpacity={0.6}
        activeStrokeWidth={6}
        inActiveStrokeWidth={6}
        progressValueColor={colors.neonYellow}
        subtitleColor={colors.textDim}
        duration={2000}
      />
    );
  }
);

const Track = forwardRef<PresetHandle, PresetProps>(({ radius = 52 }, ref) => {
  const ring = useRef<ProgressRef>(null);
  useReplay(ref, [ring]);
  return (
    <CircularProgress
      ref={ring}
      value={64}
      radius={radius}
      duration={2400}
      activeStrokeWidth={6}
      inActiveStrokeWidth={6}
      activeStrokeColor={colors.accent}
      activeStrokeSecondaryColor={colors.neonPink}
      inActiveStrokeColor={colors.track}
      progressValueColor={colors.text}
      progressFormatter={formatTrack}
      progressValueFontSize={radius * 0.36}
      title="of 4:10"
      titleColor={colors.textDim}
      thumbConfig={{ size: 16, color: '#ffffff', borderWidth: 0 }}
    />
  );
});

const Launch = forwardRef<PresetHandle, PresetProps>(({ radius = 52 }, ref) => {
  const ring = useRef<ProgressRef>(null);
  useReplay(ref, [ring]);
  return (
    <CircularProgressBase
      ref={ring}
      value={78}
      radius={radius}
      duration={2200}
      activeStrokeColor={colors.neonBlue}
      inActiveStrokeColor={colors.track}
      thumbConfig={{ size: radius * 0.55 }}
      renderThumb={() => <Text style={{ fontSize: radius * 0.38 }}>🚀</Text>}>
      <Text style={[styles.launch, { fontSize: radius * 0.26 }]}>T-minus</Text>
    </CircularProgressBase>
  );
});

const Fuel = forwardRef<PresetHandle, PresetProps>(({ radius = 52 }, ref) => {
  const ring = useRef<ProgressRef>(null);
  useReplay(ref, [ring]);
  return (
    <CircularProgress
      ref={ring}
      value={68}
      radius={radius}
      arcSweepAngle={180}
      duration={1600}
      activeStrokeWidth={radius * 0.32}
      inActiveStrokeWidth={radius * 0.32}
      strokeLinecap="butt"
      activeStrokeColor={colors.neonBlue}
      inActiveStrokeColor={colors.track}
      progressValueColor={colors.text}
      valueSuffix="%"
      title="fuel"
      titleColor={colors.textDim}
    />
  );
});

const Score = forwardRef<PresetHandle, PresetProps>(({ radius = 52 }, ref) => {
  const ring = useRef<ProgressRef>(null);
  useReplay(ref, [ring]);
  return (
    <CircularProgress
      ref={ring}
      value={742}
      maxValue={850}
      radius={radius}
      arcSweepAngle={300}
      duration={2000}
      activeStrokeWidth={4}
      inActiveStrokeWidth={4}
      activeStrokeColor={colors.neonGreen}
      inActiveStrokeColor={colors.track}
      progressValueColor={colors.text}
      progressValueFontSize={radius * 0.4}
      title="credit score"
      titleColor={colors.textDim}
      thumbConfig={{ size: 12, borderWidth: 0, color: colors.neonGreen }}
      strokeColorConfig={[
        { value: 300, color: colors.neonRed },
        { value: 600, color: colors.neonYellow },
        { value: 850, color: colors.neonGreen },
      ]}
    />
  );
});

export type PresetName =
  | 'default'
  | 'gradient'
  | 'countdown'
  | 'base-child'
  | 'activity-rings'
  | 'battery'
  | 'speed'
  | 'download'
  | 'track'
  | 'launch'
  | 'fuel'
  | 'score';

export const presets: {
  name: PresetName;
  label: string;
  hint: string;
  wide?: boolean;
  Component: React.ComponentType<
    PresetProps & { ref?: React.Ref<PresetHandle> }
  >;
}[] = [
  {
    name: 'default',
    label: 'Default',
    hint: 'Just a value',
    Component: Default,
  },
  {
    name: 'gradient',
    label: 'Gradient',
    hint: 'Two-color stroke',
    Component: Gradient,
  },
  {
    name: 'countdown',
    label: 'Countdown',
    hint: 'Dashed, custom formatter',
    Component: Countdown,
  },
  {
    name: 'base-child',
    label: 'Heart rate',
    hint: 'Base + child',
    Component: BaseChild,
  },
  {
    name: 'activity-rings',
    label: 'Activity rings',
    hint: 'Nested CircularProgressBase, staggered delay',
    wide: true,
    Component: ActivityRings,
  },
  {
    name: 'battery',
    label: 'Battery',
    hint: 'strokeColorConfig shifts color with the value',
    wide: true,
    Component: Battery,
  },
  {
    name: 'speed',
    label: 'Speed',
    hint: '270° arc + dashes',
    Component: Speed,
  },
  {
    name: 'download',
    label: 'Download',
    hint: 'Subtitle, filled background',
    Component: Download,
  },
  {
    name: 'track',
    label: 'Now playing',
    hint: 'Thumb knob at the tip',
    Component: Track,
  },
  {
    name: 'launch',
    label: 'Launch',
    hint: 'Custom thumb via renderThumb',
    Component: Launch,
  },
  {
    name: 'fuel',
    label: 'Fuel',
    hint: '180° half ring',
    Component: Fuel,
  },
  {
    name: 'score',
    label: 'Credit score',
    hint: '300° arc, color by value',
    Component: Score,
  },
];

const styles = StyleSheet.create({
  heart: { color: colors.neonRed },
  bpm: { color: colors.text, fontWeight: '700', marginTop: 2 },
  launch: { color: colors.textDim, fontWeight: '700' },
});
