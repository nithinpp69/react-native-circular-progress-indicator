import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import CircularProgress, {
  CircularProgressBase,
} from 'react-native-circular-progress-indicator';
import type {
  ProgressRef,
  StrokeColorConfigType,
} from 'react-native-circular-progress-indicator';

import { Card } from '../components/ui';
import { colors } from '../theme';

const SMALL = 52;

const batteryColors: StrokeColorConfigType[] = [
  { value: 0, color: colors.neonRed },
  { value: 40, color: colors.neonYellow },
  { value: 100, color: colors.neonGreen },
];

const formatClock = (v: number) => {
  'worklet';
  const s = Math.max(0, Math.round(v));
  return `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;
};

/** Card that replays its ring(s) on tap. */
function Preset({
  label,
  hint,
  wide,
  refs,
  children,
}: {
  label: string;
  hint: string;
  wide?: boolean;
  refs: React.RefObject<ProgressRef | null>[];
  children: ReactNode;
}) {
  return (
    <Card
      style={[styles.preset, wide && styles.presetWide]}
      onPress={() => refs.forEach(r => r.current?.reAnimate())}>
      <View style={wide ? styles.wideBody : styles.body}>{children}</View>
      <View style={wide ? styles.wideCaption : undefined}>
        <Text style={[styles.label, wide && styles.left]}>{label}</Text>
        <Text style={[styles.hint, wide && styles.left]}>{hint}</Text>
      </View>
    </Card>
  );
}

export default function ShowcaseScreen() {
  const r = {
    default: useRef<ProgressRef>(null),
    gradient: useRef<ProgressRef>(null),
    countdown: useRef<ProgressRef>(null),
    move: useRef<ProgressRef>(null),
    exercise: useRef<ProgressRef>(null),
    stand: useRef<ProgressRef>(null),
    battery: useRef<ProgressRef>(null),
    speed: useRef<ProgressRef>(null),
    download: useRef<ProgressRef>(null),
    heart: useRef<ProgressRef>(null),
  };

  // Battery drains and recharges so the stroke color visibly shifts.
  const [battery, setBattery] = useState(18);
  useEffect(() => {
    const id = setInterval(() => setBattery(b => (b < 50 ? 92 : 18)), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Circular Progress</Text>
      <Text style={styles.subtitle}>
        Animated, customizable rings. Tap a card to replay.
      </Text>

      <View style={styles.grid}>
        <Preset label="Default" hint="Just a value" refs={[r.default]}>
          <CircularProgress
            ref={r.default}
            value={70}
            radius={SMALL}
            activeStrokeColor={colors.neonGreen}
            inActiveStrokeColor={colors.track}
            duration={1400}
          />
        </Preset>

        <Preset label="Gradient" hint="Two-color stroke" refs={[r.gradient]}>
          <CircularProgress
            ref={r.gradient}
            value={82}
            radius={SMALL}
            valueSuffix="%"
            activeStrokeColor={colors.neonPink}
            activeStrokeSecondaryColor={colors.accent}
            inActiveStrokeColor={colors.track}
            progressValueColor="#c9b8ff"
            duration={1600}
          />
        </Preset>

        <Preset
          label="Countdown"
          hint="Dashed, custom formatter"
          refs={[r.countdown]}>
          <CircularProgress
            ref={r.countdown}
            value={0}
            initialValue={30}
            maxValue={30}
            duration={30000}
            onAnimationComplete={() =>
              setTimeout(() => r.countdown.current?.reAnimate(), 1000)
            }
            radius={SMALL}
            clockwise={false}
            dashedStrokeConfig={{ count: 40, width: 3 }}
            activeStrokeColor={colors.neonOrange}
            inActiveStrokeColor={colors.track}
            progressFormatter={formatClock}
            progressValueFontSize={22}
          />
        </Preset>

        <Preset label="Heart rate" hint="Base + child" refs={[r.heart]}>
          <CircularProgressBase
            ref={r.heart}
            value={64}
            radius={SMALL}
            activeStrokeColor={colors.neonRed}
            inActiveStrokeColor={colors.track}
            activeStrokeWidth={12}
            inActiveStrokeWidth={12}
            duration={1500}>
            <Text style={styles.heart}>♥</Text>
            <Text style={styles.bpm}>128 bpm</Text>
          </CircularProgressBase>
        </Preset>

        <Preset
          wide
          label="Activity rings"
          hint="Nested CircularProgressBase, staggered delay"
          refs={[r.move, r.exercise, r.stand]}>
          <CircularProgressBase
            ref={r.move}
            value={78}
            radius={64}
            activeStrokeWidth={13}
            inActiveStrokeWidth={13}
            activeStrokeColor={colors.neonRed}
            inActiveStrokeColor="#3a1420"
            duration={1600}>
            <CircularProgressBase
              ref={r.exercise}
              value={56}
              radius={48}
              activeStrokeWidth={13}
              inActiveStrokeWidth={13}
              activeStrokeColor={colors.neonGreen}
              inActiveStrokeColor="#123222"
              delay={200}
              duration={1600}>
              <CircularProgressBase
                ref={r.stand}
                value={90}
                radius={32}
                activeStrokeWidth={13}
                inActiveStrokeWidth={13}
                activeStrokeColor={colors.neonBlue}
                inActiveStrokeColor="#10233f"
                delay={400}
                duration={1600}
              />
            </CircularProgressBase>
          </CircularProgressBase>
        </Preset>

        <Preset
          wide
          label="Battery"
          hint="strokeColorConfig shifts color with the value"
          refs={[r.battery]}>
          <CircularProgress
            ref={r.battery}
            value={battery}
            radius={64}
            valueSuffix="%"
            title="Battery"
            strokeColorConfig={batteryColors}
            inActiveStrokeColor={colors.track}
            progressValueColor={colors.text}
            titleColor={colors.textDim}
            duration={1500}
          />
        </Preset>

        <Preset label="Speed" hint="Rotation + dashes" refs={[r.speed]}>
          <CircularProgress
            ref={r.speed}
            value={88}
            maxValue={160}
            radius={SMALL}
            rotation={-90}
            title="km/h"
            dashedStrokeConfig={{ count: 32, width: 5 }}
            activeStrokeColor={colors.neonBlue}
            activeStrokeSecondaryColor={colors.neonGreen}
            inActiveStrokeColor={colors.track}
            progressValueColor={colors.text}
            titleColor={colors.textDim}
            duration={1800}
          />
        </Preset>

        <Preset
          label="Download"
          hint="Subtitle, filled background"
          refs={[r.download]}>
          <CircularProgress
            ref={r.download}
            value={47}
            radius={SMALL}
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
        </Preset>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 48 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  subtitle: {
    color: colors.textDim,
    fontSize: 14,
    marginTop: 4,
    marginBottom: 18,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  preset: { width: '47.8%', alignItems: 'center', paddingVertical: 16 },
  presetWide: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  body: { marginBottom: 10 },
  wideBody: {},
  wideCaption: { flex: 1 },
  label: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 14,
    textAlign: 'center',
  },
  hint: {
    color: colors.textDim,
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
  left: { textAlign: 'left' },
  heart: { color: colors.neonRed, fontSize: 28 },
  bpm: { color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 2 },
});
