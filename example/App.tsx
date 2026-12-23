import { useState } from 'react';
import {
  Platform,
  StatusBar as RNStatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { Segmented } from './src/components/ui';
import Embed, { getEmbedParams } from './src/embed';
import ListScreen from './src/screens/ListScreen';
import PlaygroundScreen from './src/screens/PlaygroundScreen';
import QAScreen from './src/screens/QAScreen';
import ShowcaseScreen from './src/screens/ShowcaseScreen';
import { colors } from './src/theme';

const TABS = ['Showcase', 'Playground', 'List', 'QA'] as const;
type Tab = (typeof TABS)[number];

// No safe-area library: a fixed inset covers the status bar / Dynamic Island.
const TOP_INSET =
  Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 24) + 8 : 60;

// Docs-site iframes load the app with `?view=...` (web only).
const embedParams = getEmbedParams();

export default function App() {
  const [tab, setTab] = useState<Tab>('Showcase');

  if (embedParams) {
    return <Embed params={embedParams} />;
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Segmented
        options={TABS}
        value={tab}
        onChange={setTab}
        style={styles.tabs}
      />
      <View style={styles.screen}>
        {tab === 'Showcase' && <ShowcaseScreen />}
        {tab === 'Playground' && <PlaygroundScreen />}
        {tab === 'List' && <ListScreen />}
        {tab === 'QA' && <QAScreen />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingTop: TOP_INSET },
  tabs: { marginHorizontal: 16, marginBottom: 12 },
  screen: { flex: 1 },
});
