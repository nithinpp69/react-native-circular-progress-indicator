import { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Slider from '@react-native-community/slider';
import CircularProgress, {
  CircularProgressBase,
} from 'react-native-circular-progress-indicator';
import type {
  ProgressRef,
  StrokeColorConfigType,
} from 'react-native-circular-progress-indicator';

const monoFontFamily = Platform.select({
  ios: 'Courier New',
  android: 'monospace',
  default: 'monospace',
});

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {description ? (
        <Text style={styles.sectionDescription}>{description}</Text>
      ) : null}
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Button({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const multiStrokeColorConfig: StrokeColorConfigType[] = [
  { value: 0, color: '#2ecc71' },
  { value: 50, color: '#f1c40f' },
  { value: 100, color: '#e74c3c' },
];

const singleStrokeColorConfig: StrokeColorConfigType[] = [
  { value: 0, color: '#9b59b6' },
];

export default function App() {
  // #104 / #116: slider drives `value`, stepper drives `maxValue`.
  const [sliderValue, setSliderValue] = useState(40);
  const [maxValue, setMaxValue] = useState(100);

  // play / pause / reAnimate controls.
  const playPauseRef = useRef<ProgressRef>(null);

  // #126: a counter animating 0 -> 100 slowly, to eyeball for "weird
  // counting" (duplicated/skipped digits) during the progress text tween.
  const [slowCounterTarget, setSlowCounterTarget] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setSlowCounterTarget(prev => (prev >= 100 ? 0 : prev + 100));
    }, 12000);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar style="auto" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text style={styles.heading}>
          react-native-circular-progress-indicator — QA
        </Text>

        <Section title="1. Default">
          <CircularProgress value={60} />
        </Section>

        <Section
          title="1b. Non-default radius — crisp ring (#96)"
          description="Small (radius 30) and large (radius 120, thick 20pt stroke) instances, to check the ring stays crisp (no blur/aliasing) at both ends of the size range."
        >
          <View style={styles.row}>
            <CircularProgress value={60} radius={30} />
            <CircularProgress
              value={60}
              radius={120}
              activeStrokeWidth={20}
              inActiveStrokeWidth={20}
            />
          </View>
        </Section>

        <Section title="2. Title / subtitle / prefix / suffix">
          <CircularProgress
            value={72}
            title="Battery"
            subtitle="Remaining"
            valuePrefix="~"
            valueSuffix="%"
          />
        </Section>

        <Section
          title="3a. Gradient — opaque (#98)"
          description="activeStrokeColor -> activeStrokeSecondaryColor, both opaque."
        >
          <CircularProgress
            value={80}
            activeStrokeColor="#2ecc71"
            activeStrokeSecondaryColor="#3498db"
          />
        </Section>

        <Section
          title="3b. Gradient — alpha secondary color (#98)"
          description="activeStrokeSecondaryColor uses an rgba() alpha color."
        >
          <CircularProgress
            value={80}
            activeStrokeColor="#e67e22"
            activeStrokeSecondaryColor="rgba(230, 126, 34, 0.15)"
          />
        </Section>

        <Section
          title="4. Dashed at value 98 (#123)"
          description='strokeLinecap="round" is forced to butt internally so the dashes near max value never bridge/overshoot.'
        >
          <CircularProgress
            value={98}
            strokeLinecap="round"
            dashedStrokeConfig={{ count: 50, width: 4 }}
          />
        </Section>

        <Section
          title="5a. strokeColorConfig — multi-entry (#102)"
          description="Color animates across value breakpoints: green -> yellow -> red."
        >
          <CircularProgress value={72} strokeColorConfig={multiStrokeColorConfig} />
        </Section>

        <Section
          title="5b. strokeColorConfig — single-entry (#102)"
          description="A single entry should behave like a flat activeStrokeColor."
        >
          <CircularProgress value={72} strokeColorConfig={singleStrokeColorConfig} />
        </Section>

        <Section
          title="6. Slider -> value, stepper -> maxValue (#104 / #116)"
        >
          <CircularProgress value={sliderValue} maxValue={maxValue} />
          <Text style={styles.readout}>
            value: {Math.round(sliderValue)} / maxValue: {maxValue}
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={maxValue}
            value={sliderValue}
            onValueChange={setSliderValue}
          />
          <View style={styles.row}>
            <Button
              label="maxValue -10"
              onPress={() => setMaxValue(prev => Math.max(10, prev - 10))}
            />
            <Button
              label="maxValue +10"
              onPress={() => setMaxValue(prev => prev + 10)}
            />
          </View>
        </Section>

        <Section title="7. play / pause / reAnimate">
          <CircularProgress
            ref={playPauseRef}
            value={85}
            duration={3000}
          />
          <View style={styles.row}>
            <Button label="Play" onPress={() => playPauseRef.current?.play()} />
            <Button label="Pause" onPress={() => playPauseRef.current?.pause()} />
            <Button
              label="reAnimate"
              onPress={() => playPauseRef.current?.reAnimate()}
            />
          </View>
        </Section>

        <Section
          title="8. startInPausedState"
          description="Renders at zero and stays paused until play()/reAnimate() is called."
        >
          <StartPausedExample />
        </Section>

        <Section title="9. Counter-clockwise + rotation">
          <View style={styles.row}>
            <CircularProgress value={65} clockwise={false} />
            <CircularProgress value={65} rotation={180} />
          </View>
        </Section>

        <Section title="10. Two gradient instances side by side">
          <View style={styles.row}>
            <CircularProgress
              value={55}
              activeStrokeColor="#2980b9"
              activeStrokeSecondaryColor="#8e44ad"
            />
            <CircularProgress
              value={90}
              activeStrokeColor="#16a085"
              activeStrokeSecondaryColor="#f39c12"
            />
          </View>
        </Section>

        <Section
          title="11. value > maxValue"
          description="value is clamped visually to a full ring; text still shows the raw value."
        >
          <CircularProgress value={150} maxValue={100} />
        </Section>

        <Section title="12. Custom fontFamily (#115)">
          <CircularProgress
            value={63}
            title="Score"
            subtitle="This round"
            titleStyle={{ fontFamily: monoFontFamily }}
            subtitleStyle={{ fontFamily: monoFontFamily }}
            progressValueStyle={{ fontFamily: monoFontFamily }}
          />
        </Section>

        <Section
          title="13. Slow 0 -> 100 counter (#126)"
          description="Watch the digits tween for skips/duplicates while it counts."
        >
          <CircularProgress value={slowCounterTarget} duration={11000} />
        </Section>

        <Section title="14. CircularProgressBase with a child">
          <CircularProgressBase value={77} radius={60} activeStrokeWidth={14}>
            <Text style={styles.childEmoji}>🔥</Text>
          </CircularProgressBase>
        </Section>

        <View style={styles.footerSpacer} />
      </ScrollView>
    </View>
  );
}

function StartPausedExample() {
  const ref = useRef<ProgressRef>(null);
  return (
    <>
      <CircularProgress
        ref={ref}
        value={95}
        startInPausedState
        duration={2000}
      />
      <View style={styles.row}>
        <Button label="Play" onPress={() => ref.current?.play()} />
        <Button label="reAnimate" onPress={() => ref.current?.reAnimate()} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  section: {
    marginBottom: 28,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
  },
  sectionBody: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  slider: {
    width: '100%',
    marginTop: 10,
  },
  readout: {
    marginTop: 10,
    fontSize: 13,
    color: '#444',
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  childEmoji: {
    fontSize: 24,
  },
  footerSpacer: {
    height: 20,
  },
});
