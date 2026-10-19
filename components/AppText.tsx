import { StyleSheet, Text, type TextProps, type TextStyle, useWindowDimensions } from 'react-native';
import { scaleFont } from '@/lib/scale';

function scaledStyle(style: TextProps['style'], width: number, height: number): TextStyle | undefined {
  const flat = StyleSheet.flatten(style);
  if (!flat || typeof flat.fontSize !== 'number') return flat;
  const fontSize = scaleFont(flat.fontSize, width, height);
  const next: TextStyle = { ...flat, fontSize };
  if (typeof flat.lineHeight === 'number' && flat.fontSize > 0) {
    next.lineHeight = Math.round(flat.lineHeight * (fontSize / flat.fontSize));
  }
  return next;
}

/**
 * Un párrafo (tiene lineHeight) sigue en varias líneas.
 * Un texto de una línea, o uno que comparte la fila (flex), se corta con "…".
 */
function lineLimit(style: TextStyle | undefined, numberOfLines: number | undefined) {
  if (numberOfLines != null) return numberOfLines;
  if (!style) return undefined;
  if (typeof style.lineHeight === 'number') return undefined;
  if (style.flex === 1 || style.flexShrink === 1) return 1;
  return undefined;
}

export function AppText({ style, numberOfLines, ellipsizeMode = 'tail', ...props }: TextProps) {
  const { width, height } = useWindowDimensions();
  const nextStyle = scaledStyle(style, width, height);
  const lines = lineLimit(nextStyle, numberOfLines);
  return (
    <Text
      {...props}
      numberOfLines={lines}
      ellipsizeMode={ellipsizeMode}
      style={[nextStyle, lines === 1 ? styles.singleLine : null]}
    />
  );
}

const styles = StyleSheet.create({
  singleLine: {
    flexShrink: 1,
  },
});
