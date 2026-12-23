
#  React Native Circular Progress Indicator 🔥

[![license](https://img.shields.io/github/license/mashape/apistatus.svg?style=for-the-badge)]()
![platforms](https://img.shields.io/badge/platforms-Android%20%7C%20iOS%20%7C%20Web-brightgreen.svg?style=for-the-badge&colorB=191A17)
[![Version](https://img.shields.io/npm/v/react-native-circular-progress-indicator.svg?style=for-the-badge)](https://www.npmjs.com/package/react-native-circular-progress-indicator)
[![npm](https://img.shields.io/npm/dt/react-native-circular-progress-indicator.svg?style=for-the-badge)](https://www.npmjs.com/package/react-native-circular-progress-indicator)

A simple and customizable React Native circular progress indicator component. 

This project is inspired from this [Youtube tutorial](https://www.youtube.com/watch?v=x2LtzCxbWI0). Do check it out. Special mention at [@mironcatalin](https://www.youtube.com/channel/UCTcH04SRuyedaSuuQVeAcdg)

## Demo
## ❤️ [Try on Expo Snack](https://snack.expo.dev/@nithinpp69/react-native-circular-progress-indicator/?platform=ios)

![](examples/demo10.gif)
![](examples/demo.gif)
![](examples/demo2.gif)
![](examples/demo3.gif)
![](examples/demo4.gif)
![](examples/demo5.gif)
![](examples/demo6.gif)
![](examples/demo7.gif)
![](examples/demo8.gif)
![](examples/demo9.gif)
![](examples/demo11.gif)
![](examples/demo12.gif)

## ⚠️ v5 requires the New Architecture

v5 is a rewrite on top of React Native's New Architecture (Fabric), React 19
and Reanimated 4. If your app is still on the old architecture, install
`react-native-circular-progress-indicator@^4` instead — it keeps working as
before. Upgrading from v4? See [**Migrating from v4 to v5**](MIGRATION.md).

## Requirements

| | Minimum version |
|---|---|
| React | >=19.0.0 |
| React Native | >=0.79.0, **New Architecture enabled** |
| react-native-reanimated | >=4.1.0 |
| react-native-worklets | >=0.5.0 |
| react-native-svg | >=15.0.0 |

`react-native-worklets` is Reanimated 4's own peer dependency (it moved its
Babel/worklets runtime into a separate package) — install it alongside
Reanimated. `react-native-redash` is **no longer required**.

## Installation

### Expo

```bash
npx expo install react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
```

`babel-preset-expo` already configures the Reanimated/worklets Babel plugin
for you — no extra setup needed.

### Bare React Native

```bash
yarn add react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
# or
npm install react-native-circular-progress-indicator react-native-reanimated react-native-worklets react-native-svg
```

Add the worklets Babel plugin (`babel.config.js`):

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

See each library's own installation guide for any additional native setup:
[react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/installation/),
[react-native-svg](https://www.npmjs.com/package/react-native-svg#installation).

## Example
```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

<CircularProgress value={58} />
<CircularProgress
  value={60}
  radius={120}
  duration={2000}
  progressValueColor={'#ecf0f1'}
  maxValue={200}
  title={'KM/H'}
  titleColor={'white'}
  titleStyle={{fontWeight: 'bold'}}
/>
<CircularProgress
  value={60}
  activeStrokeWidth={12}
  progressValueColor={'#ecf0f1'}
/>

```
![](examples/demo.gif)

#### With value prefix/suffix

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

<CircularProgress
  value={90}
  valuePrefix={'$'}
  inActiveStrokeColor={'#2ecc71'}
  inActiveStrokeOpacity={0.2}
/>

<CircularProgress
  value={85}
  inActiveStrokeColor={'#2ecc71'}
  inActiveStrokeOpacity={0.2}
  progressValueColor={'#fff'}
  valueSuffix={'%'}
/>

```
![](examples/demo2.gif)

#### With callback function

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

<CircularProgress
  value={90}
  inActiveStrokeColor={'#2ecc71'}
  inActiveStrokeOpacity={0.2}
  progressValueColor={'#fff'}
  valueSuffix={'%'}
  onAnimationComplete={() => { alert('callback') }}
/>

```
![](examples/demo3.gif)

#### Custom

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

 <CircularProgress
  value={60}
  radius={120}
  progressValueColor={'#ecf0f1'}
  activeStrokeColor={'#f39c12'}
  inActiveStrokeColor={'#9b59b6'}
  inActiveStrokeOpacity={0.5}
  inActiveStrokeWidth={20}
  activeStrokeWidth={40}
/>
       
<CircularProgress
  value={60}
  radius={120}
  progressValueColor={'#ecf0f1'}
  activeStrokeColor={'#f39c12'}
  inActiveStrokeColor={'#9b59b6'}
  inActiveStrokeOpacity={0.5}
  inActiveStrokeWidth={40}
  activeStrokeWidth={20}
/>

<CircularProgress
  value={60}
  radius={120}
  inActiveStrokeOpacity={0.5}
  activeStrokeWidth={20}
  inActiveStrokeWidth={20}
  progressValueStyle={{ fontWeight: '100', color: 'yellow' }}
/>

```

![](examples/demo4.gif)

#### Use as a countdown timer

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

<CircularProgress
  value={0}
  radius={120}
  maxValue={10}
  initialValue={10}
  progressValueColor={'#fff'}
  activeStrokeWidth={15}
  inActiveStrokeWidth={15}
  duration={10000}
  onAnimationComplete={() => alert('time out')}
/>

```

![](examples/demo5.gif)

#### With gradient effect

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

<CircularProgress
  value={100}
  activeStrokeColor={'#2465FD'}
  activeStrokeSecondaryColor={'#C25AFF'}
/>

```

![](examples/demo6.gif)
#### With multiple child

⚠️ IMPORTANT ⚠️
`CircularProgressWithChild` has been renamed to `CircularProgressBase`. `CircularProgressWithChild` is still exported as a deprecated alias but **will be removed in v6** — please migrate to `CircularProgressBase`.

```jsx
import { CircularProgressBase } from 'react-native-circular-progress-indicator';

// accepts any react element as child
....

const props = {
  activeStrokeWidth: 25,
  inActiveStrokeWidth: 25,
  inActiveStrokeOpacity: 0.2
};

...

<CircularProgressBase
  {...props}
  value={80}
  radius={125}
  activeStrokeColor={'#e84118'}
  inActiveStrokeColor={'#e84118'}
>
  <CircularProgressBase
    {...props}
    value={87}
    radius={100}
    activeStrokeColor={'#badc58'}
    inActiveStrokeColor={'#badc58'}
  >
    <CircularProgressBase
      {...props}
      value={62}
      radius={75}
      activeStrokeColor={'#18dcff'}
      inActiveStrokeColor={'#18dcff'}
    />
  </CircularProgressBase>
</CircularProgressBase>

```

![](examples/demo7.gif)
#### Custom progress formatter function

By default, the progress value is rounded to the nearest integer. If you want to display decimal place values, you can do so by,

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

<CircularProgress
  value={30}
  radius={150}
  duration={1000}
  progressValueColor={'cyan'}
  titleFontSize={16}
  titleColor={'#333'}
  titleStyle={{ fontWeight: 'bold' }}
  circleBackgroundColor={'#333'}
  activeStrokeColor={'#2465FD'}
  activeStrokeSecondaryColor={'#C3305D'}
  inActiveStrokeColor={'white'}
  progressFormatter={(value: number) => {
    'worklet';
      
    return value.toFixed(2); // 2 decimal places
  }}
/>
```

Make sure to mark this function as a worklet function. Read more about worklets at https://docs.swmansion.com/react-native-worklets/

![](examples/demo8.gif)
#### Dashed circular progress

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

<CircularProgress
  value={97}
  radius={120}
  inActiveStrokeOpacity={0.5}
  activeStrokeWidth={15}
  inActiveStrokeWidth={20}
  progressValueStyle={{ fontWeight: '100', color: 'white' }}
  activeStrokeSecondaryColor="yellow"
  inActiveStrokeColor="black"
  duration={5000}
  dashedStrokeConfig={{
    count: 50,
    width: 4,
  }}
/>
```

![](examples/demo9.gif)
#### Animated stroke color

```jsx
import CircularProgress from 'react-native-circular-progress-indicator';

....

 <CircularProgress
  value={100}
  radius={120}
  progressValueColor={'#fff'}
  duration={10000}
  strokeColorConfig={[
    { color: 'red', value: 0 },
    { color: 'skyblue', value: 50 },
    { color: 'yellowgreen', value: 100 },
  ]}
/>
```
![](examples/demo11.gif)
#### Play, Pause, and ReAnimate

```jsx
import CircularProgress, { ProgressRef } from 'react-native-circular-progress-indicator';

const progressRef = useRef<ProgressRef>(null);

// to pause animation
progressRef.current.pause();

// to play animation
progressRef.current.play();

// to re-play animation
progressRef.current.reAnimate();

....

 <CircularProgress
  ref={progressRef}
  value={100}
  radius={120}
  duration={10000}
/>
```

![](examples/demo12.gif)

## Props

## CircularProgressBase Props

| Prop                        | Description                                                                           | Type                          | Default Value       | Required |
| :--------------------------:|:--------------------------------------------------------------------------------------|:-----------------------------:|:-------------------:|:--------:|
| value                       | progress value                                                                        | Number                        | 0                   | true     |
| initialValue                | initial progress value. Helpful when used as a countdown timer                        | Number                        | 0                   | false    |
| circleBackgroundColor       | progress circle background color                                                      | String                        | 'transparent'       | false    |
| radius                      | progress circle radius                                                                | Number                        | 60                  | false    |
| activeStrokeWidth           | active progress circle stroke width                                                   | Number                        | 10                  | false    |
| inActiveStrokeWidth         | inactive progress circle stroke width                                                 | Number                        | 10                  | false    |
| duration                    | progress animation duration                                                           | Number                        | 500                 | false    |
| delay                       | progress animation delay                                                              | Number                        | 0                   | false    |
| maxValue                    | progress maximum value. Percentage calculation is based on the maximum value provided | Number                        | 100                 | false    |
| inActiveStrokeOpacity       | inactive progress circle opacity value                                                | Number                        | 1                   | false    |
| rotation                    | rotate the progress ring by this value. Accepts a number from -360 to 360             | Number                        | 0                   | false    |
| strokeLinecap               | progress stroke line cap                                                              | 'round' or 'butt' or 'square' | 'round'             | false    |
| onAnimationComplete         | callback when animation is completed.                                                 | Function                      | ()=>null            | false    |
| activeStrokeColor           | active progress circle color                                                          | String                        | '#2ecc71'         | false    |
| activeStrokeSecondaryColor  | active progress secondary color. Use this to provide a gradient effect                | String or null                | null                | false    |
| inActiveStrokeColor         | inactive progress circle color                                                        | String                        | 'rgba(0,0,0,0.3)' | false    |
| clockwise                   | show ring progress clockwise or anti-clockwise. pass false to enable anti clock-wise  | Bool                          | true                | false    |
| dashedStrokeConfig          | display the progress circle as dashed lines with customizable stroke count and width. | DashedStrokeConfigType        | { width: 0, count: 0 }| false  |
| strokeColorConfig           | animate the progress circle stroke color based on the animation value.                | StrokeColorConfigType[]       | undefined           | false    |
| startInPausedState          | render the progress circle initially without any animation.                            | Bool                          | false               | false    |
| children                    | any react element                                                                     | React Element                 | null                | false    |                                
                                
## CircularProgress Props

CircularProgress component accepts all CircularProgressBase props except the children prop. Along with that, it also accepts the following props.

| Prop                        | Description                                                                           | Type                          | Default Value       | Required |
| :--------------------------:|:--------------------------------------------------------------------------------------|:-----------------------------:|:-------------------:|:--------:|
| title                       | title to display below the progress value                                             | String                        | ''                  | false    |
| titleStyle                  | title text style                                                                      | TextStyle                     | {}                  | false    |
| titleColor                  | title text color                                                                      | String                        |                     | false    |
| titleFontSize               | title text font size                                                                  | Number                        |                     | false    |
| subtitle                    | subtitle to display below the progress value                                          | String                        | ''                  | false    |
| subtitleStyle               | subtitle text style                                                                   | TextStyle                     | {}                  | false    |
| subtitleColor               | subtitle text color                                                                   | String                        |                     | false    |
| subtitleFontSize            | subtitle text font size                                                               | Number                        |                     | false    |
| progressValueColor          | progress value text color                                                             | String                        |                     | false    |
| progressValueStyle          | progress value text style                                                             | TextStyle                     | {}                  | false    |
| progressValueFontSize       | progress value text font size                                                         | Number                        |                     | false    |
| inActiveStrokeOpacity       | inactive progress circle opacity value                                                | Number                        | 1                   | false    |
| valuePrefix                 | prefix value                                                                          | String                        | ''                  | false    |
| valueSuffix                 | suffix value                                                                          | String                        | ''                  | false    |
| showProgressValue           | show or hide the progress text value                                                  | Bool                          | true                | false    |
| progressFormatter           | function to format the progress value. Make sure to define it as a worklet function.  | Function                      | (v)=> Math.round(v) | false    |
| allowFontScaling            | specifies whether fonts should scale to respect Text Size accessibility settings.     | Bool                          | true                | false    |
| valuePrefixStyle            | custom styling to value prefix. Use this to customize the styling of the value prefix. If not provided, the progress value style/colors will be used. | TextStyle | {} | false |
| valueSuffixStyle            | custom styling to value suffix. Use this to customize the styling of the value suffix. If not provided, the progress value style/colors will be used. | TextStyle | {} | false |

> **Note:** the progress value renders digits with `fontVariant: ['tabular-nums']` and reserves space for the widest label among `initialValue`, `maxValue` and `value` (after `progressFormatter`), so the number never shifts or clips while animating. Overriding `fontVariant` in `progressValueStyle` is supported, but proportional digits may be clipped if a later label is wider than the reserved one.

> **Note:** when `dashedStrokeConfig` is set, `strokeLinecap` is always rendered as `'butt'`, regardless of the value passed — a `round` or `square` cap would otherwise bleed past the dash gaps near the end of the animation (see [MIGRATION.md](MIGRATION.md#5-strokelinecap-is-forced-to-butt-while-dashedstrokeconfig-is-active)).

## Example app

A runnable Expo example lives in [`example/`](example), covering every prop
and usage pattern in this README plus imperative `play`/`pause`/`reAnimate`
controls.

```bash
yarn example:ios
yarn example:android
yarn example:web
```

## Methods

`pause`
Imperative method to pause the animation.

```javascript
progressRef.current.pause();
```

`play`
Imperative method to play the animation once paused.

```javascript
progressRef.current.play();
```

`reAnimate`
Imperative method to restart the animation.

```javascript
progressRef.current.reAnimate();
```

## License
This project is licensed under the MIT License.
