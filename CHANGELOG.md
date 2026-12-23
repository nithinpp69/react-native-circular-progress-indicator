###  Build: 🏠 `5.0.0` - react-native-circular-progress-indicator

---
- BREAKING: requires React >=19, React Native >=0.79 on the New Architecture, `react-native-reanimated` >=4.1.0, `react-native-svg` >=15.0.0, and the new peer dependency `react-native-worklets` >=0.5.0. Apps on the old architecture should stay on `4.x`. See [MIGRATION.md](MIGRATION.md).
- BREAKING, previously undocumented: a negative `value` now renders an empty ring (the arc fraction clamps to `[0, 1]`) instead of drawing the arc in reverse as in v4. See [MIGRATION.md](MIGRATION.md).
- BREAKING: `react-native-redash` is no longer a dependency; remove it if nothing else in your app uses it.
- BREAKING: bare React Native apps must switch the Babel plugin from `react-native-reanimated/plugin` to `react-native-worklets/plugin` (Expo's `babel-preset-expo` already handles this). See [MIGRATION.md](MIGRATION.md).
- BREAKING: `activeStrokeWidth`/`inActiveStrokeWidth` now render at their true pixel size instead of being scaled down, so rings look slightly thicker at the same values. The outer box is still exactly `radius * 2`. See [MIGRATION.md](MIGRATION.md).
- BREAKING: `strokeLinecap` is now forced to `'butt'` whenever `dashedStrokeConfig` is active, regardless of the prop value (fix for #123).
- BREAKING: explicit `titleColor`/`titleFontSize`/`subtitleColor`/`subtitleFontSize` props now always override the same keys in `titleStyle`/`subtitleStyle` (previously the style object could win). Non-conflicting style keys (e.g. `fontFamily`) now always apply. See [MIGRATION.md](MIGRATION.md).
- deprecate: `CircularProgressWithChild` is deprecated in favor of `CircularProgressBase` and will be removed in v6.
- BREAKING: value, title and subtitle text now stay inside the circle (each line is limited to the ring's inner width at its height) and truncate with `'middle'` ellipsis by default; v4 used `tail` and let long prefixes/suffixes overflow. See [MIGRATION.md](MIGRATION.md).
- feat: `ellipsizeConfig` (`value`, `title`, `subtitle` ellipsize modes, and `valueOverflow: 'ellipsize' | 'shrink'`) with new `EllipsizeConfigType` / `EllipsizeMode` exports. The number is never truncated; `'shrink'` scales the whole value row to fit instead.
- feat: #84 `StaticCircularProgress` and `StaticCircularProgressBase`: non-animated rings that look identical to the animated components at their final value, rendered with plain SVG/Text and no Reanimated per instance (for long lists). New `StaticCircularProgressProps` / `StaticCircularProgressBaseProps` types.
- feat: `arcSweepAngle` (0–360, default 360) draws gauge-style partial arcs with the gap centered at the bottom (combine with `rotation` to move it, e.g. a half ring opening upward). Track, progress, dashes, gradient, `strokeColorConfig` and the thumb follow the arc. Counter-clockwise rings are now drawn as a mirror of the ring (same look as before).
- feat: #118 a display-only thumb at the tip of the progress arc: `thumbConfig` for a built-in knob (size, fill, border; the border follows the animated stroke color) or `renderThumb` for custom content kept upright. Works on `CircularProgress` and `CircularProgressBase`; new `ThumbConfigType` export.
- feat: #121 `value` greater than `maxValue` now keeps the ring completely filled while still displaying the real value as text (verified on iOS and Android).
- feat: prop changes made after mount — `value`, `maxValue`, `clockwise`, `activeStrokeWidth`/`inActiveStrokeWidth`, `strokeColorConfig`, `progressFormatter`, `onAnimationComplete` — are now respected without needing a `key`-based remount.
- feat: export `CircularProgressProps` and `CircularProgressBaseProps` types from the package entry point.
- feat: each `CircularProgress`/`CircularProgressBase` instance now generates its own unique SVG gradient/mask ids, so multiple instances rendered together no longer clobber each other's gradient or dashed mask.
- fix: #98 gradient `activeStrokeColor`/`activeStrokeSecondaryColor` with an alpha component (`rgba(...)`, 8-digit hex) now renders with the correct opacity instead of being ignored.
- fix: #104 / #116 the progress percentage now recalculates correctly when `maxValue` changes after mount (note: a `maxValue`-only change jumps the arc to the new fraction instantly rather than animating it).
- fix: #115 `fontFamily` and other style keys in `titleStyle`/`subtitleStyle` are no longer silently overridden.
- fix: #123 the dashed progress ring no longer reads as fully filled before reaching 100%.
- fix: #128 the progress value text is centered on the ring again on recent React Native. v4 positioned it with `StyleSheet.absoluteFillObject`, which is `undefined` on newer React Native, so the text fell below the ring; v5 uses `StyleSheet.absoluteFill` and also removes the TextInput's default vertical padding.
- fix: #126 the progress value text no longer drops digits while counting (e.g. around 9 -> 10). The value box is now sized for the wider of the `initialValue` and `value` labels (after `progressFormatter`), and a shorter number hugs a lone prefix/suffix, and digits render with `fontVariant: ['tabular-nums']`.
- fix: dashed rings (`dashedStrokeConfig`) no longer have the outer edge of their dashes clipped flat at the top, bottom, left and right.
- fix: the animated progress value text no longer freezes/snaps back to its initial value shortly after the animation settles on iOS.
- fix: `strokeColorConfig` now animates the stroke color on web too. react-native-svg's web renderer only applies an animated `stroke` given as a processed color, so v5 sends that form on web (native still receives the color string).
- fix: #127 no more `[Reanimated] createAnimatedPropAdapter is no longer necessary in Reanimated 4` warning flooding the console; animated stroke colors (`strokeColorConfig`) no longer use the adapter.
- fix: removed library console warnings on iOS/web from worklet ref captures and animated-props dependency arrays.
- fix (presumed — could not be confirmed against the original report): #102 a single-entry `strokeColorConfig` no longer crashes on mount; the exact crash signature described in the report was reproduced and fixed here, but the original report itself was never confirmed upstream.
- fix (presumed — could not be confirmed against the original report): #106 realtime prop changes now apply consistently on both platforms; the likely root cause (stale closures over changed props) is gone, but no Android-specific repro was available to confirm.
- fix: #122 a screen refresh (e.g. pull-to-refresh) no longer resets the value text to 0 or stops the ring from re-animating. Re-rendering the parent kept the TextInput's `defaultValue` at `initialValue`, which recent React Native shows after the animation settles; v5 keeps it in sync with the animated value and respects value changes after mount. Verified on iOS and Android.

###  Build: 🏠 `4.4.0` - react-native-circular-progress-indicator

---
- feat: add imperative methods to play, pause, and reAnimate
###  Build: 🏠 `4.3.0` - react-native-circular-progress-indicator

---
- feat: change stroke color based on animation value
###  Build: 🏠 `4.2.1` - react-native-circular-progress-indicator

---
- fix prefix and suffix style on android

###  Build: 🏠 `4.2.0` - react-native-circular-progress-indicator

---
- make prefix and suffix separate text components
- add separate styles for prefix and suffix value

###  Build: 🏠 `4.1.1` - react-native-circular-progress-indicator

---
- fix: make dashed circle fill color transparent
###  Build: 🏠 `4.1.0` - react-native-circular-progress-indicator

---
- feat: added dashed circle configuration.
- chore: added build setup with react-native-builder-bob.

###  Build: 🏠 `4.0.0` - react-native-circular-progress-indicator

---
- Fixed extra padding issue from the `CircularProgress` component. 
- Added `allowFontScaling` prop to the `CircularProgress` component. Pass `false` to disable font scaling.
###  Build: 🏠 `3.2.1` - react-native-circular-progress-indicator

---
- Bug fixes and improvements.
###  Build: 🏠 `3.2.0` - react-native-circular-progress-indicator

---
- Added web support.
- Now you can use the component in web too.

###  Build: 🏠 `3.1.0` - react-native-circular-progress-indicator

---
- Updated internal working of the module.
- Refactored the code to several standalone components.
- Moved all the animation logic to a custom hook `useAnimatedValue`

###  Build: 🏠 `3.0.1` - react-native-circular-progress-indicator

---
- Updated typos in the readme. Renamed props are now updated in the readme as well.

###  Build: 🏠 `3.0.0` - react-native-circular-progress-indicator

---
- add types to styles
- refactor styles and colors
- add linear easing to the animation. This will look better when used as a countdown timer.
- add new progress formatter function. By default it will round the progress value to the nearest integer. You can also pass a function to format the progress value.
  This function has to be a worklet function.
- replace `CircularProgressWithChild` with `CircularProgressBase` component.  `CircularProgressWithChild` 
  component will be eventually removed from the package in favor of `CircularProgressBase`. Eventually, all the
  progress logic will be moved into the `CircularProgressBase`. The CircularProgressWithChild component is still available
  in the package but will be removed in the next releases Please use the new CircularProgressBase component instead.
