# Migrating from v4 to v5

v5 is a rewrite of the animation internals on top of React Native's **New
Architecture** (Fabric), React 19 and Reanimated 4. If your app is not yet on
the New Architecture, **stay on `4.x`** — see [Requirements](#requirements)
below.

## Requirements

| | v4 | v5 |
|---|---|---|
| React | any | **>=19** |
| React Native | >=0.59, old or new architecture | **>=0.79, New Architecture only** |
| react-native-reanimated | v2/v3 | **>=4.1.0** |
| react-native-worklets | n/a | **>=0.5.0** (peer; Reanimated 4 split worklets into its own package) |
| react-native-svg | any | **>=15.0.0** |
| react-native-redash | required (for `withPause`) | **no longer needed** — remove it |

If your app can't move to the New Architecture yet, keep depending on
`react-native-circular-progress-indicator@^4` — it continues to work as
before and is not being removed from npm.

### Babel plugin change (bare React Native)

v4 needed the Reanimated plugin:

```js
// babel.config.js — v4
module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: ['react-native-reanimated/plugin'],
};
```

v5 needs the **worklets** plugin instead (Reanimated 4 moved its Babel
transform into `react-native-worklets`):

```js
// babel.config.js — v5
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-worklets/plugin'],
};
```

If you use Expo, `babel-preset-expo` already wires this up for you — no
manual plugin entry is needed.

### Dependency changes

```diff
- "react-native-redash": "^16.0.0",
- "react-native-reanimated": "^2.0.0", // or "^3.0.0"
+ "react-native-reanimated": ">=4.1.0",
+ "react-native-worklets": ">=0.5.0",
  "react-native-svg": ">=15.0.0",
```

`react-native-redash` is gone from this library's dependency tree entirely —
the `withPause` helper it provided is now vendored internally. If nothing
else in your app uses `react-native-redash`, remove it.

## Behavior changes

### 1. Stroke width now renders at its true pixel size

v4 scaled the whole ring down by `radius / (radius + strokeWidth)` before
drawing it, so a thick `activeStrokeWidth`/`inActiveStrokeWidth` made the
visible ring noticeably thinner than the number you passed. v5 draws the
stroke at the exact width you specify.

- The **outer box** is unchanged: it is still exactly `radius * 2` ×
  `radius * 2`.
- The ring itself will look slightly **thicker** at the same `radius` /
  `strokeWidth` values as before. If you want the old proportions back,
  shrink the stroke width relative to the radius (e.g. what used to be
  `activeStrokeWidth={10}` at `radius={60}` now reads thicker; reduce the
  stroke width if you want to match the old look exactly).

No prop changed — this is a rendering-math fix, not an API change.

### 2. The arc fraction is now clamped to `[0, 1]`

```jsx
<CircularProgress value={150} maxValue={100} />
```

- **v4:** the arc fraction could exceed a full circle, producing visual
  artifacts.
- **v5:** the arc clamps at a full circle once `value >= maxValue`. The
  **displayed text** still shows the real value (`150`), only the ring stops
  at 100%.

**BREAKING, previously undocumented:** this clamp also applies at the other
end, to a negative `value`:

```jsx
<CircularProgress value={-20} maxValue={100} />
```

- **v4:** a negative `value` drew the arc in reverse (the fraction was
  never clamped on the low end), filling the ring backwards from zero.
- **v5:** the fraction clamps to `0`, so a negative `value` now renders an
  **empty ring** instead of a reverse-filled one. The displayed text still
  shows the real (negative) value.

Also note: changing only `maxValue` after mount **jumps** the arc to the
new fraction instantly — it does not animate, unlike a `value` change.

### 3. `CircularProgressWithChild` is deprecated

```diff
- import { CircularProgressWithChild } from 'react-native-circular-progress-indicator';
+ import { CircularProgressBase } from 'react-native-circular-progress-indicator';
```

`CircularProgressWithChild` still works in v5 (it's an alias for
`CircularProgressBase`) but is marked `@deprecated` and **will be removed in
v6**. Update your imports now.

### 4. Title/subtitle style precedence now matches documented behavior

When both an explicit prop and a style object key the same visual property,
the explicit prop now always wins — consistently for `title`, `subtitle` and
the progress value text.

```jsx
<CircularProgress
  value={60}
  titleColor={'red'}
  titleStyle={{ color: 'blue', fontFamily: 'Menlo' }}
/>
```

- **v4:** `titleStyle.color` ('blue') won over `titleColor` for `title`/
  `subtitle` (an ordering bug — the opposite was already true for the
  progress value text).
- **v5:** `titleColor`/`titleFontSize` (and `subtitleColor`/
  `subtitleFontSize`) always win over the same keys in `titleStyle`/
  `subtitleStyle`, matching what the docs always said. The progress value
  text's precedence is unchanged (explicit props already won there).
- Any **non-conflicting** style key (e.g. `fontFamily`, `fontWeight`,
  `letterSpacing`) from `titleStyle`/`subtitleStyle`/`progressValueStyle` now
  reliably applies — it is layered on top of the defaults, underneath the
  explicit-prop overrides.

If you were relying on `titleStyle.color`/`titleStyle.fontSize` (or the
`subtitle` equivalents) silently overriding `titleColor`/`titleFontSize`,
remove the conflicting key from the style object, or move the value into the
`*Color`/`*FontSize` prop.

### 5. `strokeLinecap` is forced to `'butt'` while `dashedStrokeConfig` is active

```jsx
<CircularProgress
  value={98}
  dashedStrokeConfig={{ count: 50, width: 4 }}
  strokeLinecap={'round'} // now ignored — rendered as 'butt'
/>
```

With a `round` (or `square`) linecap, the active ring's rounded caps at the
moving tip *and* the fixed start point bled past the arc boundary and could
visually bridge the still-inactive dashes near the end of the animation
(reported as "fully filled before reaching 100%", #123). v5 always renders
`'butt'` caps while a dashed mask is active, regardless of what you pass for
`strokeLinecap`. Non-dashed rings are unaffected — `strokeLinecap` behaves
exactly as before when `dashedStrokeConfig` is not set.

### 6. Prop changes after mount are now respected — remove `key` remount hacks

In v4, several props were captured once on mount and never re-read, so many
apps worked around this by forcing a remount:

```diff
  <CircularProgress
-   key={`${value}-${maxValue}-${clockwise}`} // no longer needed
    value={value}
    maxValue={maxValue}
    clockwise={clockwise}
    activeStrokeColor={activeStrokeColor}
    activeStrokeWidth={activeStrokeWidth}
    onAnimationComplete={onAnimationComplete}
  />
```

v5 reacts correctly, without remounting, to changes in: `value`, `maxValue`,
`clockwise`, `activeStrokeWidth`/`inActiveStrokeWidth`, `strokeColorConfig`,
`progressFormatter`, and `onAnimationComplete`. Remove any `key`-based
remount workaround — it's no longer needed and will cause an unwanted
restart-from-zero animation on every change.

Note: `initialValue` is the one exception by design — it's only read on
mount and when you call `reAnimate()`, since it represents the animation's
*starting* point (useful for countdown timers), not a live value.

### 7. Text now stays inside the circle, with middle ellipsis by default

In v4 the title was capped at 70% of the component width and truncated with
`tail`, so long titles/subtitles could still overlap the ring, and a long
`valuePrefix`/`valueSuffix` simply ran outside the circle.

v5 limits every line to the space inside the ring at its height and
truncates with **`'middle'`** by default. The number itself is never
truncated; the prefix/suffix give way to it (each keeps room for at least an
ellipsis). Configure it with `ellipsizeConfig`:

```tsx
<CircularProgress
  value={72}
  valuePrefix="Remaining balance $"
  title="Monthly rewards"
  ellipsizeConfig={{
    value: 'tail',          // prefix/suffix truncation
    title: 'tail',          // v4-like title truncation
    subtitle: 'clip',
    valueOverflow: 'shrink', // scale the value row down instead of truncating
  }}
/>
```

## New exported types

`CircularProgressProps`, `CircularProgressBaseProps`, `ThumbConfigType`,
`EllipsizeConfigType`, `EllipsizeMode`, `StaticCircularProgressProps` and
`StaticCircularProgressBaseProps` are now exported from the package entry
point, for typing wrapper components or prop objects:

```ts
import type {
  CircularProgressProps,
  CircularProgressBaseProps,
} from 'react-native-circular-progress-indicator';
```

## Fixed bugs you may have been working around

- Gradient `activeStrokeColor`/`activeStrokeSecondaryColor` with an alpha
  component (`rgba(...)` or 8-digit hex) now renders with the correct
  opacity instead of ignoring it (#98).
- A single-entry `strokeColorConfig` no longer crashes on mount (#102).
- The progress value text is now vertically centered (#128).
- `fontFamily` (and other non-conflicting keys) in `titleStyle`/
  `subtitleStyle` now reliably apply (#115).
- Multiple `CircularProgress` instances rendered at once no longer share (and
  overwrite) the same internal SVG gradient/mask ids.
