import { FlatList, StyleSheet, Text, View } from 'react-native';
import { StaticCircularProgress } from 'react-native-circular-progress-indicator';

import { colors } from '../theme';

const tasks = Array.from({ length: 100 }, (_, i) => ({
  id: String(i),
  name: `Task ${i + 1}`,
  value: (i * 37) % 101,
}));

const palette = [
  colors.neonGreen,
  colors.neonBlue,
  colors.neonPink,
  colors.neonOrange,
];

/** 100 rows of StaticCircularProgress: no Reanimated per ring (#84). */
export default function ListScreen() {
  return (
    <FlatList
      data={tasks}
      keyExtractor={t => t.id}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <Text style={styles.header}>
          100 rows of StaticCircularProgress: plain SVG, no animation cost.
        </Text>
      }
      renderItem={({ item, index }) => (
        <View style={styles.row}>
          <StaticCircularProgress
            value={item.value}
            radius={22}
            activeStrokeWidth={5}
            inActiveStrokeWidth={5}
            activeStrokeColor={palette[index % palette.length]}
            inActiveStrokeColor={colors.track}
            progressValueColor={colors.text}
            valueSuffix="%"
          />
          <View style={styles.meta}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.hint}>{item.value}% complete</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 48 },
  header: { color: colors.textDim, fontSize: 13, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorder,
  },
  meta: { flex: 1 },
  name: { color: colors.text, fontWeight: '700', fontSize: 15 },
  hint: { color: colors.textDim, fontSize: 12, marginTop: 2 },
});
