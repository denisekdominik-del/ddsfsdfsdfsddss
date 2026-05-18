import React from 'react';
import { Text, StyleSheet, StyleProp, TextStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

type Size = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'large';

interface Props {
  children: React.ReactNode;
  size?: Size;
  weight?: '400' | '500' | '600' | '700' | '800';
  dim?: boolean;
  color?: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

export function Heading({ children, size = 'body', weight, dim, color, style, numberOfLines }: Props) {
  const theme = useTheme();
  const baseStyle = sizes[size];
  const fontWeight = weight ?? baseStyle.fontWeight;
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        baseStyle,
        { color: color ?? (dim ? theme.textDim : theme.text), fontWeight: fontWeight as TextStyle['fontWeight'] },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const sizes = StyleSheet.create({
  h1: { fontSize: 40, lineHeight: 44, fontWeight: '700', letterSpacing: -1.0 },
  large: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.8 },
  h2: { fontSize: 28, lineHeight: 32, fontWeight: '700', letterSpacing: -0.6 },
  h3: { fontSize: 20, lineHeight: 24, fontWeight: '600', letterSpacing: -0.3 },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400', letterSpacing: -0.1 },
  caption: { fontSize: 13, lineHeight: 16, fontWeight: '500', letterSpacing: 0 },
});
