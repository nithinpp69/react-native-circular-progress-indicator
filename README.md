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

### [📖 Documentation & live playground →](https://nithinpp69.github.io/react-native-circular-progress-indicator/)

Every recipe and prop, running live in your browser.

</div>

## Features

- 🎞️ Smooth UI-thread animations, with `play` / `pause` / `reAnimate`
- 🌈 Gradients, dashed rings, and stroke colors that change with the value
- 🔤 Title, subtitle, prefix/suffix and a custom value formatter
- 📋 `StaticCircularProgress` for long lists: identical look, no animation cost
- 🌗 Gauges and half rings: any arc from 0–360° with `arcSweepAngle`
- 🎯 A thumb at the tip of the arc: a knob or your own icon
- 🧩 `CircularProgressBase` for your own content, including nested rings
- 📏 TypeScript types included, 100% test coverage

> **v5 requires the New Architecture** (React 19, React Native 0.79+, Reanimated 4.1+).
> Apps on the old architecture should stay on `react-native-circular-progress-indicator@^4`.
> Upgrading? See [**Migrating from v4 to v5**](MIGRATION.md).

## Installation

**Expo**

```bash
npx expo install react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
```

**Bare React Native**

```bash
yarn add react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
cd ios && pod install
```

Then add `'react-native-worklets/plugin'` to the `plugins` in `babel.config.js`.
Expo's `babel-preset-expo` already does this.

| Peer dependency | Minimum |
|---|---|
| react | 19.0.0 |
| react-native | 0.79.0 (New Architecture) |
| react-native-reanimated | 4.1.0 |
| react-native-worklets | 0.5.0 |
| react-native-svg | 15.0.0 |

## Quick start

```tsx
import CircularProgress from 'react-native-circular-progress-indicator';

export default function Example() {
  return <CircularProgress value={70} valueSuffix="%" />;
}
```

See the [documentation](https://nithinpp69.github.io/react-native-circular-progress-indicator/) for recipes (gradients, countdown timers, nested rings, colors by value), the full props reference and the ref methods.

## Example app

[`example/`](example) is an Expo app with a Showcase, a Playground covering every prop, and regression checks.

```bash
yarn install
yarn example:ios      # or example:android / example:web
```

## Contributing

```bash
yarn lint && yarn typecheck && yarn test:coverage
yarn docs:preview     # build the docs site locally at http://localhost:4173
```

Releases are cut from GitHub Actions: **Actions → Release → Run workflow** on `main`. See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

MIT. Inspired by this [YouTube tutorial](https://www.youtube.com/watch?v=x2LtzCxbWI0) by
[@mironcatalin](https://www.youtube.com/channel/UCTcH04SRuyedaSuuQVeAcdg).
