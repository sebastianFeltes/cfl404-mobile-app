import {
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  useWindowDimensions,
} from 'react-native';
import { scaleFont } from '@/lib/scale';

function scaleInputStyle(style: StyleProp<TextStyle>, width: number, height: number) {
  const flat = StyleSheet.flatten(style);
  if (!flat || typeof flat.fontSize !== 'number') return style;
  const fontSize = scaleFont(flat.fontSize, width, height);
  const ratio = fontSize / flat.fontSize;
  const next: TextStyle = { ...flat, fontSize };
  if (typeof flat.lineHeight === 'number') {
    next.lineHeight = Math.round(flat.lineHeight * ratio);
  }
  if (typeof flat.minHeight === 'number') {
    next.minHeight = Math.round(flat.minHeight * ratio);
  }
  if (typeof flat.height === 'number') {
    next.height = Math.max(Math.round(flat.height * ratio), fontSize + 16);
  }
  return next;
}

export function AppTextInput({ style, ...props }: TextInputProps) {
  const { width, height } = useWindowDimensions();
  return <TextInput {...props} style={scaleInputStyle(style, width, height)} />;
}
