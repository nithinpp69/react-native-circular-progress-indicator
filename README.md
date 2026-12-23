<div align="center">

# React Native Circular Progress Indicator

**Animated, fully customizable circular progress rings for React Native.**<br/>
Built on Reanimated 4 and react-native-svg. Runs on iOS, Android and Web.

[![npm version](https://img.shields.io/npm/v/react-native-circular-progress-indicator.svg?style=flat-square&color=7c6bff)](https://www.npmjs.com/package/react-native-circular-progress-indicator)
[![npm downloads](https://img.shields.io/npm/dt/react-native-circular-progress-indicator.svg?style=flat-square&color=2ef2a0)](https://www.npmjs.com/package/react-native-circular-progress-indicator)
[![CI](https://img.shields.io/github/actions/workflow/status/nithinpp69/react-native-circular-progress-indicator/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/nithinpp69/react-native-circular-progress-indicator/actions/workflows/ci.yml)
![platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20Android%20%7C%20Web-3ab8ff?style=flat-square)
[![license](https://img.shields.io/npm/l/react-native-circular-progress-indicator.svg?style=flat-square&color=ff4fd8)](LICENSE)

<img src="examples/hero.gif" width="320" alt="Showcase of animated circular progress rings" />

</div>

## Features

- 🎞️ Smooth UI-thread animations, with `play` / `pause` / `reAnimate` controls
- 🌈 Gradients, dashed rings, and stroke colors that change with the value
- 🔤 Title, subtitle, prefix/suffix and a custom value formatter (timers, decimals, units)
- 🧩 `CircularProgressBase` for your own content, including nested rings
- 🔁 Props update live after mount: `value`, `maxValue`, colors, stroke widths, callbacks
- 📏 TypeScript types included, 100% test coverage

> **v5 requires the New Architecture.** Apps on the old architecture should stay on
> `react-native-circular-progress-indicator@^4`. Upgrading? See
> [**Migrating from v4 to v5**](MIGRATION.md).

## Requirements

| | Minimum version |
|---|---|
| React | >=19.0.0 |
| React Native | >=0.79.0, **New Architecture enabled** |
| react-native-reanimated | >=4.1.0 |
| react-native-worklets | >=0.5.0 |
| react-native-svg | >=15.0.0 |

`react-native-worklets` is Reanimated 4's own peer dependency; install it alongside Reanimated.
`react-native-redash` is **no longer required**.

## Installation

### Expo

```bash
npx expo install react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
```

`babel-preset-expo` already configures the worklets Babel plugin, so no extra setup is needed.

### Bare React Native

```bash
yarn add react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
# or
npm install react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
```

Add the worklets Babel plugin to `babel.config.js`:

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-worklets/plugin'],
};
```

Then install pods for iOS:

```bash
cd ios && pod install
```

See each library's guide for any extra native setup:
[react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/installation/),
[react-native-svg](https://www.npmjs.com/package/react-native-svg#installation).

## Quick start

```tsx
import CircularProgress from 'react-native-circular-progress-indicator';

export default function Example() {
  return <CircularProgress value={70} />;
}
```

## Recipes

Every image below is a preset from the [example app](#example-app). Colors come from its dark theme.

<table>
<tr>
<td width="200" align="center"><img src="examples/recipe-default.png" width="180" alt="Default ring at 70" /></td>
<td>

**Basic**

```tsx
<CircularProgress
  value={70}
  radius={52}
  duration={1400}
  activeStrokeColor="#2ef2a0"
  inActiveStrokeColor="#232a3d"
/>
```

</td>
</tr>
<tr>
<td align="center"><img src="examples/recipe-gradient.png" width="180" alt="Gradient ring at 82%" /></td>
<td>

**Gradient with a suffix**: `activeStrokeSecondaryColor` blends into `activeStrokeColor`. Colors with alpha (`rgba()`, 8-digit hex) are supported.

```tsx
<CircularProgress
  value={82}
  valueSuffix="%"
  activeStrokeColor="#ff4fd8"
  activeStrokeSecondaryColor="#7c6bff"
  inActiveStrokeColor="#232a3d"
  progressValueColor="#c9b8ff"
/>
```

</td>
</tr>
<tr>
<td align="center"><img src="examples/recipe-countdown.png" width="180" alt="Dashed countdown timer" /></td>
<td>

**Countdown timer**: count down from `initialValue` to `value`. Add dashes and format the label as `m:ss`.

```tsx
const formatClock = (v: number) => {
  'worklet';
  const s = Math.max(0, Math.round(v));
  return `${Math.floor(s / 60)}:${s % 60 < 10 ? '0' : ''}${s % 60}`;
};

<CircularProgress
  value={0}
  initialValue={30}
  maxValue={30}
  duration={30000}
  clockwise={false}
  dashedStrokeConfig={{ count: 40, width: 3 }}
  activeStrokeColor="#ffb347"
  inActiveStrokeColor="#232a3d"
  progressFormatter={formatClock}
  onAnimationComplete={() => console.log('time is up')}
/>
```

`progressFormatter` runs on the UI thread, so it must be a [worklet](https://docs.swmansion.com/react-native-worklets/) (`'worklet'` directive).

</td>
</tr>
<tr>
<td align="center"><img src="examples/recipe-battery.png" width="180" alt="Battery ring colored by value" /></td>
<td>

**Color by value**: `strokeColorConfig` interpolates the stroke color as the value animates.

```tsx
<CircularProgress
  value={battery}
  valueSuffix="%"
  title="Battery"
  strokeColorConfig={[
    { value: 0, color: '#ff2d6f' },
    { value: 40, color: '#ffd43b' },
    { value: 100, color: '#2ef2a0' },
  ]}
  inActiveStrokeColor="#232a3d"
/>
```

</td>
</tr>
<tr>
<td align="center"><img src="examples/recipe-speed.png" width="180" alt="Dashed speed gauge with rotation" /></td>
<td>

**Gauge**: a custom `maxValue`, `rotation`, a title, and a dashed gradient stroke.

```tsx
<CircularProgress
  value={88}
  maxValue={160}
  rotation={-90}
  title="km/h"
  dashedStrokeConfig={{ count: 32, width: 5 }}
  activeStrokeColor="#3ab8ff"
  activeStrokeSecondaryColor="#2ef2a0"
  inActiveStrokeColor="#232a3d"
/>
```

</td>
</tr>
<tr>
<td align="center"><img src="examples/recipe-download.png" width="180" alt="Download ring with subtitle" /></td>
<td>

**Subtitle and filled background**

```tsx
<CircularProgress
  value={47}
  valueSuffix="%"
  subtitle="of 1.2 GB"
  circleBackgroundColor="#1a1e2b"
  activeStrokeColor="#ffd43b"
  inActiveStrokeColor="#232a3d"
  inActiveStrokeOpacity={0.6}
  activeStrokeWidth={6}
  inActiveStrokeWidth={6}
/>
```

</td>
</tr>
<tr>
<td align="center"><img src="examples/recipe-base-child.png" width="180" alt="Ring with a heart icon inside" /></td>
<td>

**Your own content**: `CircularProgressBase` draws the ring and renders whatever children you pass.

```tsx
import { CircularProgressBase } from 'react-native-circular-progress-indicator';

<CircularProgressBase
  value={64}
  activeStrokeColor="#ff2d6f"
  inActiveStrokeColor="#232a3d"
  activeStrokeWidth={12}
  inActiveStrokeWidth={12}>
  <Text>♥</Text>
  <Text>128 bpm</Text>
</CircularProgressBase>
```

</td>
</tr>
<tr>
<td align="center"><img src="examples/recipe-activity-rings.png" width="200" alt="Three nested activity rings" /></td>
<td>

**Nested rings**: stack `CircularProgressBase` components with decreasing radii. Stagger them with `delay`.

```tsx
const ring = { activeStrokeWidth: 13, inActiveStrokeWidth: 13, duration: 1600 };

<CircularProgressBase {...ring} value={78} radius={64}
  activeStrokeColor="#ff2d6f" inActiveStrokeColor="#3a1420">
  <CircularProgressBase {...ring} value={56} radius={48} delay={200}
    activeStrokeColor="#2ef2a0" inActiveStrokeColor="#123222">
    <CircularProgressBase {...ring} value={90} radius={32} delay={400}
      activeStrokeColor="#3ab8ff" inActiveStrokeColor="#10233f" />
  </CircularProgressBase>
</CircularProgressBase>
```

</td>
</tr>
</table>

### Play, pause and re-animate

```tsx
import { useRef } from 'react';
import CircularProgress, { type ProgressRef } from 'react-native-circular-progress-indicator';

const ref = useRef<ProgressRef>(null);

<CircularProgress ref={ref} value={100} duration={10000} startInPausedState />;

ref.current?.play();      // start or resume
ref.current?.pause();     // pause at the current position
ref.current?.reAnimate(); // restart from initialValue
```

## Example app

<img align="right" src="examples/playground.png" width="240" alt="Playground tab of the example app" />

The Expo app in [`example/`](example) has three tabs:

- **Showcase**: the presets above. Tap one to replay it.
- **Playground**: a live ring with a control for every prop. A Code tab shows the JSX for your settings, ready to copy.
- **QA**: regression checks for fixed issues.

```bash
yarn install
yarn example:ios      # or example:android / example:web
```

The example needs Node 22+ (Expo SDK 58).

<br clear="right"/>

## Props

### CircularProgressBase

`CircularProgressBase` draws the ring and renders `children` in the center.

**Value & animation**

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | **required** | Progress value. |
| `initialValue` | `number` | `0` | Starting value for the animation. Useful for countdowns. |
| `maxValue` | `number` | `100` | Value that fills the ring. The fraction is computed from `max(initialValue, maxValue)`. |
| `duration` | `number` | `500` | Animation duration in ms. |
| `delay` | `number` | `0` | Delay before the animation starts, in ms. |
| `clockwise` | `boolean` | `true` | Direction of progress. `false` fills anti-clockwise. |
| `rotation` | `number` | `0` | Rotates the ring, in degrees (-360 to 360). |
| `startInPausedState` | `boolean` | `false` | Render paused at `initialValue`. Call `play()` to start. |
| `onAnimationComplete` | `() => void` | `() => null` | Called when an animation reaches its target. Not called when interrupted. |

**Stroke & size**

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `radius` | `number` | `60` | Ring radius. The component is `radius * 2` square. |
| `activeStrokeWidth` | `number` | `10` | Width of the progress stroke. |
| `inActiveStrokeWidth` | `number` | `10` | Width of the track stroke. |
| `strokeLinecap` | `'round' \| 'butt' \| 'square'` | `'round'` | Line cap of the progress stroke. Treated as `'butt'` while `dashedStrokeConfig` is active. |
| `inActiveStrokeOpacity` | `number` | `1` | Opacity of the track. |
| `dashedStrokeConfig` | `{ count: number; width: number }` | `{ count: 0, width: 0 }` | Draws the ring as `count` dashes of `width`. |

**Color**

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `activeStrokeColor` | `string` | `'#2ecc71'` | Progress stroke color. |
| `activeStrokeSecondaryColor` | `string \| null` | `null` | Second color for a gradient. Alpha colors are supported. |
| `inActiveStrokeColor` | `string` | `'rgba(0,0,0,0.3)'` | Track color. |
| `circleBackgroundColor` | `string` | `'transparent'` | Fill inside the ring. |
| `strokeColorConfig` | `{ value: number; color: string }[]` | `undefined` | Stroke color interpolated by value. Overrides `activeStrokeColor`. |

**Other**

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | `null` | Content rendered in the center. |

### CircularProgress

Accepts every `CircularProgressBase` prop except `children`, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showProgressValue` | `boolean` | `true` | Show or hide the value text. |
| `progressFormatter` | `(v: number) => number \| string` | `(v) => Math.round(v)` | Formats the displayed value. Must be a worklet. |
| `progressValueColor` | `string` | `activeStrokeColor` | Value text color. |
| `progressValueFontSize` | `number` | `radius / 2` | Value text size. |
| `progressValueStyle` | `TextStyle` | `{}` | Value text style. `progressValueColor` and `progressValueFontSize` take precedence for those keys. |
| `valuePrefix` | `string` | `''` | Text before the value. |
| `valueSuffix` | `string` | `''` | Text after the value. |
| `valuePrefixStyle` | `TextStyle` | `{}` | Prefix style. Falls back to the value style. |
| `valueSuffixStyle` | `TextStyle` | `{}` | Suffix style. Falls back to the value style. |
| `title` | `string` | `''` | Text below the value. |
| `titleColor` | `string` | `activeStrokeColor` | Title color. |
| `titleFontSize` | `number` | `radius / 4` | Title size. |
| `titleStyle` | `TextStyle` | `{}` | Title style. `titleColor` and `titleFontSize` take precedence for those keys. |
| `subtitle` | `string` | `''` | Text below the title. |
| `subtitleColor` | `string` | `activeStrokeColor` | Subtitle color. |
| `subtitleFontSize` | `number` | `radius / 5` | Subtitle size. |
| `subtitleStyle` | `TextStyle` | `{}` | Subtitle style. `subtitleColor` and `subtitleFontSize` take precedence for those keys. |
| `allowFontScaling` | `boolean` | `true` | Respect the system text-size setting. |

> **Value text sizing:** digits render with `fontVariant: ['tabular-nums']`, and the text box is
> sized for the wider of the `initialValue` and `value` labels (after `progressFormatter`). The
> number therefore never shifts or clips while it animates. With only a suffix the number is
> right-aligned; with only a prefix it is left-aligned. If you override `fontVariant` in
> `progressValueStyle`, proportional digits may clip when a later label is wider than the
> reserved one.

### Ref methods (`ProgressRef`)

| Method | Description |
| --- | --- |
| `play()` | Start, or resume after `pause()` or `startInPausedState`. |
| `pause()` | Pause at the current position. |
| `reAnimate()` | Restart from `initialValue` and animate to the latest `value`. |

### Exported types

`ProgressRef`, `CircularProgressProps`, `CircularProgressBaseProps`, `DashedStrokeConfigType`, `StrokeColorConfigType`.

`CircularProgressWithChild` is a deprecated alias of `CircularProgressBase`. It will be removed in v6.

## Contributing

```bash
yarn install
yarn lint && yarn typecheck && yarn test:coverage
```

CI runs the same checks and enforces 100% coverage. See [CHANGELOG.md](CHANGELOG.md) for release history.

## Credits

Inspired by this [YouTube tutorial](https://www.youtube.com/watch?v=x2LtzCxbWI0) by
[@mironcatalin](https://www.youtube.com/channel/UCTcH04SRuyedaSuuQVeAcdg).

## License

MIT
