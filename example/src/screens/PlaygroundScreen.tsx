import { useRef, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import CircularProgress, {
  CircularProgressBase,
} from 'react-native-circular-progress-indicator';
import type { ProgressRef } from 'react-native-circular-progress-indicator';

import {
  Button,
  Card,
  Chips,
  OptionRow,
  Segmented,
  SliderRow,
  SwatchRow,
  TextRow,
  ToggleRow,
} from '../components/ui';
import {
  initialState,
  remountKey,
  toCode,
  toProps,
  type ColorConfigKey,
  type ComponentKey,
  type FontKey,
  type FormatterKey,
  type Linecap,
  type PlaygroundState,
  type ThumbKey,
  type EllipsizeKey,
  type OverflowKey,
} from '../playground/model';
import { colors, mono, swatches } from '../theme';

const TABS = ['Value', 'Stroke', 'Color', 'Dash', 'Text', 'Code'] as const;
type Tab = (typeof TABS)[number];

const STAGE = 2 * 110 + 24;
const auto = (v: number) => (v === 0 ? 'auto' : `${v}`);

export default function PlaygroundScreen() {
  const [s, setS] = useState<PlaygroundState>(initialState);
  const [tab, setTab] = useState<Tab>('Value');
  const [completed, setCompleted] = useState(0);
  const ref = useRef<ProgressRef>(null);

  const set =
    <K extends keyof PlaygroundState>(key: K) =>
    (v: PlaygroundState[K]) =>
      setS(prev => ({ ...prev, [key]: v }));

  const isBase = s.component === 'CircularProgressBase';
  const props = toProps(s);
  const code = toCode(s);
  const onAnimationComplete = () => setCompleted(c => c + 1);

  return (
    <View style={styles.root}>
      <Card style={styles.stage}>
        <View style={styles.ring}>
          {isBase ? (
            <CircularProgressBase
              key={remountKey(s)}
              ref={ref}
              {...props}
              onAnimationComplete={onAnimationComplete}>
              <Text style={styles.child}>⚡</Text>
            </CircularProgressBase>
          ) : (
            <CircularProgress
              key={remountKey(s)}
              ref={ref}
              {...props}
              onAnimationComplete={onAnimationComplete}
            />
          )}
        </View>
        <View style={styles.actions}>
          <Button label="▶ Play" onPress={() => ref.current?.play()} />
          <Button label="❚❚ Pause" onPress={() => ref.current?.pause()} />
          <Button label="↻" onPress={() => ref.current?.reAnimate()} />
          <Button label="Reset" onPress={() => setS(initialState)} />
        </View>
        <Text style={styles.status}>onAnimationComplete × {completed}</Text>
      </Card>

      <View style={styles.tabs}>
        <Chips fill options={TABS} value={tab} onChange={setTab} />
      </View>

      <ScrollView contentContainerStyle={styles.controls}>
        {tab === 'Value' && (
          <>
            <Segmented<ComponentKey>
              options={['CircularProgress', 'CircularProgressBase']}
              value={s.component}
              onChange={set('component')}
              style={styles.componentPicker}
            />
            <SliderRow
              label="value"
              value={s.value}
              min={-20}
              max={200}
              onChange={set('value')}
            />
            <SliderRow
              label="maxValue"
              value={s.maxValue}
              min={0}
              max={200}
              onChange={set('maxValue')}
            />
            <SliderRow
              label="initialValue"
              value={s.initialValue}
              min={0}
              max={100}
              onChange={set('initialValue')}
            />
            <SliderRow
              label="duration"
              value={s.duration}
              min={0}
              max={5000}
              step={100}
              onChange={set('duration')}
              format={v => `${v}ms`}
            />
            <SliderRow
              label="delay"
              value={s.delay}
              min={0}
              max={2000}
              step={100}
              onChange={set('delay')}
              format={v => `${v}ms`}
            />
            <SliderRow
              label="rotation"
              value={s.rotation}
              min={-180}
              max={180}
              step={15}
              onChange={set('rotation')}
              format={v => `${v}°`}
            />
            <SliderRow
              label="arcSweepAngle"
              value={s.arcSweepAngle}
              min={0}
              max={360}
              step={5}
              onChange={set('arcSweepAngle')}
              format={v => `${v}°`}
            />
            <ToggleRow
              label="clockwise"
              value={s.clockwise}
              onChange={set('clockwise')}
            />
            <ToggleRow
              label="startInPausedState"
              value={s.startInPausedState}
              onChange={set('startInPausedState')}
            />
          </>
        )}

        {tab === 'Stroke' && (
          <>
            <SliderRow
              label="radius"
              value={s.radius}
              min={30}
              max={110}
              onChange={set('radius')}
            />
            <SliderRow
              label="activeStrokeWidth"
              value={s.activeStrokeWidth}
              min={1}
              max={40}
              onChange={set('activeStrokeWidth')}
            />
            <SliderRow
              label="inActiveStrokeWidth"
              value={s.inActiveStrokeWidth}
              min={1}
              max={40}
              onChange={set('inActiveStrokeWidth')}
            />
            <SliderRow
              label="inActiveStrokeOpacity"
              value={s.inActiveStrokeOpacity}
              min={0}
              max={1}
              step={0.05}
              onChange={set('inActiveStrokeOpacity')}
              format={v => v.toFixed(2)}
            />
            <OptionRow<Linecap>
              label="strokeLinecap"
              options={['round', 'butt', 'square']}
              value={s.strokeLinecap}
              onChange={set('strokeLinecap')}
            />
            <OptionRow<ThumbKey>
              label="thumb"
              options={['none', 'knob', 'emoji']}
              value={s.thumb}
              onChange={set('thumb')}
            />
            <SliderRow
              label="thumb size"
              value={s.thumbSize}
              min={0}
              max={48}
              onChange={set('thumbSize')}
              format={auto}
            />
          </>
        )}

        {tab === 'Color' && (
          <>
            <SwatchRow
              label="activeStrokeColor"
              value={s.activeStrokeColor}
              options={swatches}
              onChange={v => set('activeStrokeColor')(v ?? colors.neonGreen)}
            />
            <SwatchRow
              label="activeStrokeSecondaryColor (gradient)"
              value={s.activeStrokeSecondaryColor}
              options={[
                null,
                ...swatches.slice(0, 8),
                'rgba(124,107,255,0.25)',
              ]}
              onChange={set('activeStrokeSecondaryColor')}
            />
            <SwatchRow
              label="inActiveStrokeColor"
              value={s.inActiveStrokeColor}
              options={swatches}
              onChange={v => set('inActiveStrokeColor')(v ?? colors.track)}
            />
            <SwatchRow
              label="circleBackgroundColor"
              value={s.circleBackgroundColor}
              options={['transparent', colors.raised, '#1f1235', '#0f2a22']}
              onChange={v => set('circleBackgroundColor')(v ?? 'transparent')}
            />
            <OptionRow<ColorConfigKey>
              label="strokeColorConfig"
              options={['none', 'traffic', 'neon']}
              value={s.strokeColorConfig}
              onChange={set('strokeColorConfig')}
            />
          </>
        )}

        {tab === 'Dash' && (
          <>
            <SliderRow
              label="dash count"
              value={s.dashCount}
              min={0}
              max={80}
              onChange={set('dashCount')}
            />
            <SliderRow
              label="dash width"
              value={s.dashWidth}
              min={0}
              max={20}
              step={0.5}
              onChange={set('dashWidth')}
            />
            <Text style={styles.note}>
              Both above 0 enable dashedStrokeConfig. strokeLinecap is treated
              as 'butt' while dashes are on.
            </Text>
          </>
        )}

        {tab === 'Text' &&
          (isBase ? (
            <Text style={styles.note}>
              CircularProgressBase renders your own children instead of the
              value text. Switch to CircularProgress on the Value tab for text
              props.
            </Text>
          ) : (
            <>
              <ToggleRow
                label="showProgressValue"
                value={s.showProgressValue}
                onChange={set('showProgressValue')}
              />
              <OptionRow<FormatterKey>
                label="progressFormatter"
                options={['round', 'decimal', 'pad', 'clock']}
                value={s.formatter}
                onChange={set('formatter')}
              />
              <TextRow
                label="valuePrefix"
                value={s.valuePrefix}
                onChange={set('valuePrefix')}
                placeholder="e.g. $"
              />
              <TextRow
                label="valueSuffix"
                value={s.valueSuffix}
                onChange={set('valueSuffix')}
                placeholder="e.g. %"
              />
              <ToggleRow
                label="small prefix/suffix (style)"
                value={s.smallAffixes}
                onChange={set('smallAffixes')}
              />
              <TextRow
                label="title"
                value={s.title}
                onChange={set('title')}
                placeholder="e.g. Battery"
              />
              <ToggleRow
                label="italic title (titleStyle)"
                value={s.italicTitle}
                onChange={set('italicTitle')}
              />
              <TextRow
                label="subtitle"
                value={s.subtitle}
                onChange={set('subtitle')}
                placeholder="e.g. Remaining"
              />
              <ToggleRow
                label="spaced subtitle (subtitleStyle)"
                value={s.spacedSubtitle}
                onChange={set('spacedSubtitle')}
              />
              <OptionRow<FontKey>
                label="progressValueStyle"
                options={['system', 'mono', 'light']}
                value={s.font}
                onChange={set('font')}
              />
              <SliderRow
                label="progressValueFontSize"
                value={s.progressValueFontSize}
                min={0}
                max={80}
                onChange={set('progressValueFontSize')}
                format={auto}
              />
              <SliderRow
                label="titleFontSize"
                value={s.titleFontSize}
                min={0}
                max={40}
                onChange={set('titleFontSize')}
                format={auto}
              />
              <SliderRow
                label="subtitleFontSize"
                value={s.subtitleFontSize}
                min={0}
                max={32}
                onChange={set('subtitleFontSize')}
                format={auto}
              />
              <SwatchRow
                label="progressValueColor"
                value={s.progressValueColor}
                options={[null, ...swatches.slice(0, 8)]}
                onChange={set('progressValueColor')}
              />
              <SwatchRow
                label="titleColor"
                value={s.titleColor}
                options={[null, ...swatches.slice(0, 8)]}
                onChange={set('titleColor')}
              />
              <SwatchRow
                label="subtitleColor"
                value={s.subtitleColor}
                options={[null, ...swatches.slice(0, 8)]}
                onChange={set('subtitleColor')}
              />
              <OptionRow<OverflowKey>
                label="valueOverflow"
                options={['ellipsize', 'shrink']}
                value={s.valueOverflow}
                onChange={set('valueOverflow')}
              />
              <OptionRow<EllipsizeKey>
                label="ellipsize value"
                options={['head', 'middle', 'tail', 'clip']}
                value={s.ellipsizeValue}
                onChange={set('ellipsizeValue')}
              />
              <OptionRow<EllipsizeKey>
                label="ellipsize title"
                options={['head', 'middle', 'tail', 'clip']}
                value={s.ellipsizeTitle}
                onChange={set('ellipsizeTitle')}
              />
              <OptionRow<EllipsizeKey>
                label="ellipsize subtitle"
                options={['head', 'middle', 'tail', 'clip']}
                value={s.ellipsizeSubtitle}
                onChange={set('ellipsizeSubtitle')}
              />
              <ToggleRow
                label="allowFontScaling"
                value={s.allowFontScaling}
                onChange={set('allowFontScaling')}
              />
            </>
          ))}

        {tab === 'Code' && (
          <>
            <View style={styles.code}>
              <Text selectable style={styles.codeText}>
                {code}
              </Text>
            </View>
            <View style={styles.actions}>
              <Button
                primary
                label="Share code"
                onPress={() => Share.share({ message: code })}
              />
            </View>
            <Text style={styles.note}>
              Only props that differ from the library defaults are listed.
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 16 },
  stage: { alignItems: 'center', paddingVertical: 12 },
  ring: { height: STAGE, justifyContent: 'center', alignItems: 'center' },
  actions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 8,
  },
  status: { color: colors.textDim, fontSize: 11, marginTop: 8 },
  child: { fontSize: 40 },
  tabs: { marginVertical: 12 },
  componentPicker: { marginBottom: 6 },
  controls: { paddingBottom: 48 },
  note: { color: colors.textDim, fontSize: 12, marginTop: 12, lineHeight: 18 },
  code: {
    backgroundColor: '#05060a',
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  codeText: {
    color: '#9fb3ff',
    fontFamily: mono,
    fontSize: 12,
    lineHeight: 18,
  },
});
