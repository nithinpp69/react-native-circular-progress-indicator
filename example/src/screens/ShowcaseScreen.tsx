import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '../components/ui';
import { presets, type PresetHandle } from '../presets';
import { colors } from '../theme';

/** Card that replays its preset on tap. */
function PresetCard({ preset }: { preset: (typeof presets)[number] }) {
  const ref = useRef<PresetHandle>(null);
  const { Component, wide, label, hint } = preset;
  return (
    <Card
      style={[styles.preset, wide && styles.presetWide]}
      onPress={() => ref.current?.replay()}>
      <View style={wide ? undefined : styles.body}>
        <Component ref={ref} />
      </View>
      <View style={wide ? styles.wideCaption : undefined}>
        <Text style={[styles.label, wide && styles.left]}>{label}</Text>
        <Text style={[styles.hint, wide && styles.left]}>{hint}</Text>
      </View>
    </Card>
  );
}

export default function ShowcaseScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Circular Progress</Text>
      <Text style={styles.subtitle}>
        Animated, customizable rings. Tap a card to replay.
      </Text>
      <View style={styles.grid}>
        {presets.map(preset => (
          <PresetCard key={preset.name} preset={preset} />
        ))}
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
});
