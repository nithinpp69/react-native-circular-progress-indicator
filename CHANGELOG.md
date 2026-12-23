###  Build: 🏠 `5.0.0` - react-native-circular-progress-indicator

---
#### ⚠️ Breaking changes
- Requires React >=19, React Native >=0.79 on the **New Architecture**, `react-native-reanimated` >=4.0.0, `react-native-svg` >=15.0.0, and the new peer dependency `react-native-worklets` >=0.5.0. Apps on the old architecture should stay on `4.x`.
- `react-native-redash` is no longer a dependency; remove it if nothing else in your app uses it.
- Bare React Native apps must switch the Babel plugin from `react-native-reanimated/plugin` to `react-native-worklets/plugin` (Expo's `babel-preset-expo` already handles this).
- `activeStrokeWidth`/`inActiveStrokeWidth` now render at their true pixel size (previously scaled down by `radius / (radius + strokeWidth)`), so rings look slightly thicker at the same values. The outer box is still exactly `radius * 2`.
- `strokeLinecap` is now forced to `'butt'` whenever `dashedStrokeConfig` is active, regardless of the prop value (#123).
- Explicit `titleColor`/`titleFontSize`/`subtitleColor`/`subtitleFontSize` props now always override the same keys in `titleStyle`/`subtitleStyle` (previously the style object could win). Non-conflicting style keys (e.g. `fontFamily`) now always apply.
- `CircularProgressWithChild` is deprecated in favor of `CircularProgressBase` and will be removed in v6.
- See [MIGRATION.md](MIGRATION.md) for full upgrade details.

#### ✨ Added
- `value` greater than `maxValue` now clamps the ring to a full circle while still displaying the real value as text.
- Prop changes made after mount — `value`, `maxValue`, `clockwise`, `activeStrokeWidth`/`inActiveStrokeWidth`, `strokeColorConfig`, `progressFormatter`, `onAnimationComplete` — are now respected without needing a `key`-based remount.
- Export `CircularProgressProps` and `CircularProgressBaseProps` types from the package entry point.
- Each `CircularProgress`/`CircularProgressBase` instance now generates its own unique SVG gradient/mask ids, so multiple instances rendered together no longer clobber each other's gradient or dashed mask.

#### 🐛 Fixed
- #98: gradient `activeStrokeColor`/`activeStrokeSecondaryColor` with an alpha component (`rgba(...)`, 8-digit hex) now renders with the correct opacity instead of being ignored.
- #102: a single-entry `strokeColorConfig` no longer crashes on mount (likely fixed — root cause reproduced and fixed, though the original report was never confirmed upstream).
- #104 / #116: the progress percentage now recalculates correctly when `maxValue` changes after mount.
- #106: realtime prop changes are now applied consistently across platforms.
- #115: `fontFamily` and other style keys in `titleStyle`/`subtitleStyle` are no longer silently overridden.
- #122: the progress no longer resets to 0 / fails to re-animate on refresh.
- #123: the dashed progress ring no longer reads as fully filled before reaching 100%.
- #128: the progress value text is now vertically centered.
- The animated progress value text no longer freezes/snaps back to its initial value shortly after the animation settles on iOS.
- Removed library console warnings on iOS/web from worklet ref captures and animated-props dependency arrays.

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
