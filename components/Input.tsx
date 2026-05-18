import React from 'react';
import { TextInput, TextInputProps, View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Heading } from './Heading';

interface Props extends TextInputProps {
  label?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({ label, containerStyle, style, ...rest }: Props) {
  const theme = useTheme();
  return (
    <View style={[{ marginBottom: 16 }, containerStyle]}>
      {label && (
        <Heading size="caption" dim style={{ marginBottom: 6 }}>
          {label.toUpperCase()}
        </Heading>
      )}
      <TextInput
        placeholderTextColor={theme.textMuted}
        {...rest}
        style={[
          styles.input,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: theme.bgElevated,
          },
          style,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    fontSize: 17,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
