// Web-only views for the documentation site, which loads this app in iframes:
//   ?view=hero                      animated ring cluster
//   ?view=gallery                   every preset in a labelled grid (README GIF)
//   ?view=recipe&name=<preset>      one Showcase preset, tap to replay
//   ?view=playground                the full Playground
//   ?view=prop                      a demo ring whose props the parent page
//                                   sets via postMessage({ type: 'props', props })
// Any view also accepts postMessage({ type: 'replay' }); the prop view also
// accepts { type: 'play' } and { type: 'pause' }.
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import CircularProgress from 'react-native-circular-progress-indicator';
import type { ProgressRef } from 'react-native-circular-progress-indicator';

import { presets, type PresetHandle, type PresetName } from './presets';
import PlaygroundScreen from './screens/PlaygroundScreen';
import { colors } from './theme';

export type EmbedParams = { view: string; name?: string; radius?: number };

/** Reads `?view=` on web; returns null in the regular app. */
export function getEmbedParams(): EmbedParams | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null;
  }
  const query = new URLSearchParams(window.location.search);
  const view = query.get('view');
  if (!view) {
    return null;
  }
  const radius = Number(query.get('radius'));
  return {
    view,
    name: query.get('name') ?? undefined,
    radius: radius > 0 ? radius : undefined,
  };
}

type Message =
  | { type: 'replay' | 'play' | 'pause' }
  | { type: 'props'; props: Record<string, unknown> };

function useParentMessages(onMessage: (message: Message) => void) {
  const handler = useRef(onMessage);
  handler.current = onMessage;
  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.data && typeof event.data.type === 'string') {
        handler.current(event.data as Message);
      }
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, []);
}

function Recipe({ name, radius }: { name?: string; radius?: number }) {
  const preset = presets.find(p => p.name === (name as PresetName));
  const ref = useRef<PresetHandle>(null);
  useParentMessages(m => m.type === 'replay' && ref.current?.replay());
  if (!preset) {
    return null;
  }
  const { Component } = preset;
  return (
    <Pressable style={styles.center} onPress={() => ref.current?.replay()}>
      <Component ref={ref} radius={radius} />
    </Pressable>
  );
}

function Hero() {
  const refs = [
    useRef<PresetHandle>(null),
    useRef<PresetHandle>(null),
    useRef<PresetHandle>(null),
  ];
  const replay = () => refs.forEach(r => r.current?.replay());
  useParentMessages(m => m.type === 'replay' && replay());
  useEffect(() => {
    const id = setInterval(replay, 7000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [Gradient, Rings, Battery] = (
    ['gradient', 'activity-rings', 'battery'] as const
  ).map(n => presets.find(p => p.name === n)!.Component);
  return (
    <Pressable style={[styles.center, styles.row]} onPress={replay}>
      <Gradient ref={refs[0]} radius={62} />
      <Rings ref={refs[1]} radius={86} />
      <Battery ref={refs[2]} radius={62} />
    </Pressable>
  );
}

/** Every Showcase preset in a dark labelled grid, for the README GIF. */
function Gallery() {
  return (
    <View style={styles.gallery}>
      {presets.map(({ name, label, hint, Component }) => (
        <View key={name} style={styles.galleryCell}>
          <View style={styles.galleryRing}>
            <Component
              radius={name === 'activity-rings' || name === 'battery' ? 58 : 52}
            />
          </View>
          <Text style={styles.galleryLabel}>{label}</Text>
          <Text style={styles.galleryHint}>{hint}</Text>
        </View>
      ))}
    </View>
  );
}

/** Starting point for the props table demo; the parent page overrides keys. */
const propDemoBase = {
  value: 72,
  radius: 70,
  duration: 900,
  activeStrokeColor: colors.neonGreen,
  inActiveStrokeColor: colors.track,
};

function PropDemo() {
  const [props, setProps] = useState<Record<string, unknown>>({});
  const ref = useRef<ProgressRef>(null);
  useParentMessages(m => {
    if (m.type === 'props') {
      setProps(m.props);
    } else if (m.type === 'play') {
      ref.current?.play();
    } else if (m.type === 'pause') {
      ref.current?.pause();
    } else {
      ref.current?.reAnimate();
    }
  });
  useEffect(() => {
    // Replay so the change is visible, unless the demo is meant to start
    // paused (reAnimate would un-pause it).
    if (!props.startInPausedState) {
      ref.current?.reAnimate();
    }
  }, [props]);
  return (
    <Pressable style={styles.center} onPress={() => ref.current?.reAnimate()}>
      <CircularProgress
        key={`${props.initialValue}-${props.startInPausedState}`}
        ref={ref}
        {...propDemoBase}
        {...props}
      />
    </Pressable>
  );
}

export default function Embed({ params }: { params: EmbedParams }) {
  useEffect(() => {
    // Let the docs page's background show through the iframe.
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
  }, []);

  return (
    <View style={styles.root}>
      {params.view === 'hero' && <Hero />}
      {params.view === 'gallery' && <Gallery />}
      {params.view === 'recipe' && (
        <Recipe name={params.name} radius={params.radius} />
      )}
      {params.view === 'prop' && <PropDemo />}
      {params.view === 'playground' && (
        <View style={styles.playground}>
          <PlaygroundScreen />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gallery: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    padding: 24,
    rowGap: 22,
  },
  galleryCell: { width: 210, alignItems: 'center' },
  galleryRing: { height: 128, justifyContent: 'center', alignItems: 'center' },
  galleryLabel: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 14,
    marginTop: 8,
  },
  galleryHint: {
    color: colors.textDim,
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
  root: { flex: 1, backgroundColor: 'transparent' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 28 },
  playground: { flex: 1, paddingTop: 16, backgroundColor: colors.bg },
});
