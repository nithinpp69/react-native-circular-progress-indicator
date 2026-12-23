import React, { useMemo, useState, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import styles from '../../circularProgress/styles';
import { getStrokeWidth } from '../../utils/circleMath';
import {
  allocateAffixWidths,
  estimateLineHeight,
  getLineWidths,
} from '../../utils/textFit';
import type { CircularProgressProps } from '../../types';

// Array styles always flatten to an object.
const flattenText = (style: StyleProp<TextStyle>[]): TextStyle =>
  StyleSheet.flatten(style) as TextStyle;

export type ValueAlign = 'left' | 'center' | 'right';

type TextStackProps = Pick<
  CircularProgressProps,
  | 'title'
  | 'titleStyle'
  | 'titleColor'
  | 'titleFontSize'
  | 'subtitle'
  | 'subtitleStyle'
  | 'subtitleColor'
  | 'subtitleFontSize'
  | 'progressValueColor'
  | 'progressValueStyle'
  | 'progressValueFontSize'
  | 'valuePrefix'
  | 'valueSuffix'
  | 'valuePrefixStyle'
  | 'valueSuffixStyle'
  | 'allowFontScaling'
  | 'ellipsizeConfig'
> & {
  showProgressValue: boolean;
  radius: number;
  rotation: number;
  activeStrokeColor: string;
  activeStrokeWidth: number;
  inActiveStrokeWidth: number;
  /** Widest label the number will show (sizes the measured value box). */
  sizerText: string;
  /** Renders the number itself (animated or static) at the given alignment. */
  renderValue: (valueAlign: ValueAlign) => ReactNode;
};

/**
 * The text inside the ring shared by the animated and static components:
 * value row (prefix + number + suffix), title and subtitle, each limited to
 * the ring's inner width at its height, with ellipsis/shrink handling.
 */
const TextStack: React.FC<TextStackProps> = ({
  radius,
  rotation,
  activeStrokeColor,
  activeStrokeWidth,
  inActiveStrokeWidth,
  sizerText,
  renderValue,
  title,
  titleStyle,
  titleColor,
  titleFontSize,
  subtitle,
  subtitleStyle,
  subtitleColor,
  subtitleFontSize,
  progressValueColor,
  progressValueStyle,
  progressValueFontSize,
  valuePrefix,
  valueSuffix,
  valuePrefixStyle,
  valueSuffixStyle,
  showProgressValue,
  allowFontScaling,
  ellipsizeConfig,
}: TextStackProps) => {
  const styleProps = useMemo(
    () => ({
      radius,
      rotation,
      progressValueColor,
      progressValueFontSize,
      activeStrokeColor,
      titleColor,
      titleFontSize,
      showProgressValue,
      subtitleColor,
      subtitleFontSize,
    }),
    [
      radius,
      rotation,
      progressValueColor,
      progressValueFontSize,
      activeStrokeColor,
      titleColor,
      titleFontSize,
      showProgressValue,
      subtitleColor,
      subtitleFontSize,
    ]
  );
  const computedStyles = useMemo(() => styles(styleProps), [styleProps]);

  const valueEllipsize = ellipsizeConfig?.value ?? 'middle';
  const titleEllipsize = ellipsizeConfig?.title ?? 'middle';
  const subtitleEllipsize = ellipsizeConfig?.subtitle ?? 'middle';
  const shrinkValue = ellipsizeConfig?.valueOverflow === 'shrink';
  const hasTitle = !!title;
  const hasSubtitle = !!subtitle;

  // Max width of each text line so the whole stack stays inside the ring's
  // inner circle (chord at each line's height, from its effective font size).
  const [valueRowWidth, titleWidth, subtitleWidth] = useMemo(() => {
    const lines: { style: TextStyle; present: boolean }[] = [
      {
        present: showProgressValue,
        style: flattenText([
          computedStyles.input,
          progressValueStyle,
          computedStyles.fromProps,
        ]),
      },
      {
        present: hasTitle,
        style: flattenText([
          computedStyles.title,
          computedStyles.titleBase,
          titleStyle,
          computedStyles.titleFromProps,
        ]),
      },
      {
        present: hasSubtitle,
        style: flattenText([
          computedStyles.title,
          computedStyles.subtitleBase,
          subtitleStyle,
          computedStyles.subtitleFromProps,
        ]),
      },
    ];
    const shown = lines.filter(line => line.present);
    const innerRadius = Math.max(
      0,
      radius - getStrokeWidth(activeStrokeWidth, inActiveStrokeWidth)
    );
    const widths = getLineWidths({
      innerRadius,
      lineHeights: shown.map(line => estimateLineHeight(line.style)),
      gaps: shown.slice(1).map(line =>
        // Percentage margins can't be resolved here; treat them as 0.
        typeof line.style.marginTop === 'number' ? line.style.marginTop : 0
      ),
      padding: innerRadius * 0.05,
    });
    let next = 0;
    return lines.map(line => (line.present ? widths[next++] : 0));
  }, [
    computedStyles,
    showProgressValue,
    hasTitle,
    hasSubtitle,
    progressValueStyle,
    titleStyle,
    subtitleStyle,
    radius,
    activeStrokeWidth,
    inActiveStrokeWidth,
  ]);

  // A hidden copy of the value row is laid out with no width limit and
  // reports the natural widths of the row and of each part. Both modes size
  // the visible row from those numbers (the visible row can't be measured:
  // it is already constrained to the component's width).
  const [natural, setNatural] = useState({
    rowWidth: 0,
    rowHeight: 0,
    prefix: 0,
    box: 0,
    suffix: 0,
  });
  const measure =
    (key: 'prefix' | 'box' | 'suffix') =>
    (e: { nativeEvent: { layout: { width: number } } }) => {
      const width = e.nativeEvent.layout.width;
      setNatural(prev =>
        prev[key] === width ? prev : { ...prev, [key]: width }
      );
    };
  const valueLineHeight = estimateLineHeight(
    flattenText([
      computedStyles.input,
      progressValueStyle,
      computedStyles.fromProps,
    ])
  );
  const collapse = (scale: number, height: number) =>
    (-height * (1 - scale)) / 2;

  // Ellipsize mode: affixes give way to the number, but each keeps room for
  // at least an ellipsis (1em) so iOS never draws a clipped glyph.
  const affixMinWidth = (affixStyle: StyleProp<TextStyle>) =>
    flattenText([
      computedStyles.input,
      progressValueStyle,
      computedStyles.fromProps,
      affixStyle,
    ]).fontSize as number; // the base input style always sets fontSize
  const measured = natural.box > 0;
  const allocation = allocateAffixWidths({
    available: valueRowWidth,
    box: natural.box,
    prefix: valuePrefix ? natural.prefix : 0,
    suffix: valueSuffix ? natural.suffix : 0,
    prefixMin: valuePrefix ? affixMinWidth(valuePrefixStyle) : 0,
    suffixMin: valueSuffix ? affixMinWidth(valueSuffixStyle) : 0,
  });

  const affixProps = shrinkValue
    ? { numberOfLines: 1 }
    : { numberOfLines: 1, ellipsizeMode: valueEllipsize };

  let valueRowStyle: ViewStyle;
  let prefixFit: TextStyle | undefined;
  let suffixFit: TextStyle | undefined;
  if (shrinkValue) {
    const scale =
      natural.rowWidth > valueRowWidth ? valueRowWidth / natural.rowWidth : 1;
    valueRowStyle = {
      ...(natural.rowWidth > 0
        ? { width: Math.ceil(natural.rowWidth) + 1 }
        : {}),
      marginVertical: collapse(scale, natural.rowHeight),
      transform: [{ scale }],
    };
  } else if (measured) {
    // Explicit widths: iOS doesn't flex-shrink text items that have a
    // minWidth, so flex alone can't fit the row there.
    valueRowStyle = {
      maxWidth: allocation.rowWidth,
      marginVertical: collapse(allocation.scale, valueLineHeight),
      transform: [{ scale: allocation.scale }],
    };
    prefixFit = { width: allocation.prefixWidth, flexShrink: 0 };
    suffixFit = { width: allocation.suffixWidth, flexShrink: 0 };
  } else {
    // First frame, before measuring: let flex keep things inside.
    valueRowStyle = { maxWidth: valueRowWidth };
    prefixFit = computedStyles.affixShrink;
    suffixFit = computedStyles.affixShrink;
  }

  return (
    <View
      testID="progress-value-container"
      style={[StyleSheet.absoluteFill, computedStyles.valueContainer]}>
      {showProgressValue && (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={computedStyles.measureHost}>
          <View
            testID="progress-value-measure"
            style={computedStyles.valueContainerRow}
            onLayout={e => {
              const { width, height } = e.nativeEvent.layout;
              setNatural(prev =>
                prev.rowWidth === width && prev.rowHeight === height
                  ? prev
                  : { ...prev, rowWidth: width, rowHeight: height }
              );
            }}>
            {[valuePrefix, sizerText, valueSuffix].map((text, i) =>
              text ? (
                <Text
                  key={i}
                  testID={`progress-value-measure-${
                    ['prefix', 'box', 'suffix'][i]
                  }`}
                  onLayout={measure((['prefix', 'box', 'suffix'] as const)[i])}
                  style={[
                    computedStyles.input,
                    progressValueStyle,
                    computedStyles.fromProps,
                    i === 0 && valuePrefixStyle,
                    i === 2 && valueSuffixStyle,
                    i === 1 && computedStyles.tabular,
                  ]}
                  allowFontScaling={allowFontScaling}>
                  {text}
                </Text>
              ) : null
            )}
          </View>
        </View>
      )}
      {showProgressValue && (
        <View
          testID="progress-value-row"
          style={[computedStyles.valueContainerRow, valueRowStyle]}>
          {!!valuePrefix && (
            <Text
              testID="progress-bar-value-prefix"
              style={[
                computedStyles.input,
                progressValueStyle,
                computedStyles.fromProps,
                valuePrefixStyle,
                prefixFit,
              ]}
              {...affixProps}
              allowFontScaling={allowFontScaling}>
              {valuePrefix}
            </Text>
          )}
          {renderValue(
            // The box is sized for the widest label; hug the lone affix.
            !!valueSuffix && !valuePrefix
              ? 'right'
              : !!valuePrefix && !valueSuffix
                ? 'left'
                : 'center'
          )}
          {!!valueSuffix && (
            <Text
              testID="progress-bar-value-suffix"
              style={[
                computedStyles.input,
                progressValueStyle,
                computedStyles.fromProps,
                valueSuffixStyle,
                suffixFit,
              ]}
              {...affixProps}
              allowFontScaling={allowFontScaling}>
              {valueSuffix}
            </Text>
          )}
        </View>
      )}
      {title && title !== '' ? (
        <Text
          testID="progress-title-text"
          style={[
            computedStyles.title,
            computedStyles.titleBase,
            titleStyle,
            computedStyles.titleFromProps,
            { maxWidth: titleWidth },
          ]}
          numberOfLines={1}
          ellipsizeMode={titleEllipsize}
          allowFontScaling={allowFontScaling}>
          {title}
        </Text>
      ) : null}
      {subtitle && subtitle !== '' ? (
        <Text
          testID="progress-subtitle-text"
          style={[
            computedStyles.title,
            computedStyles.subtitleBase,
            subtitleStyle,
            computedStyles.subtitleFromProps,
            { maxWidth: subtitleWidth },
          ]}
          numberOfLines={1}
          ellipsizeMode={subtitleEllipsize}
          allowFontScaling={allowFontScaling}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
};

export default TextStack;
