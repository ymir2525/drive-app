// theme/Themed.js
import React from 'react';
import {
  View as RNView,
  Text as RNText,
  ScrollView as RNScrollView,
  SafeAreaView as RNSafeAreaView,
} from 'react-native';
import { useTheme } from './ThemeContext';

export function ThemedScreen({ style, ...props }) {
  const { colors } = useTheme();
  return <RNView style={[{ flex: 1, backgroundColor: colors.background }, style]} {...props} />;
}

export function ThemedCard({ style, ...props }) {
  const { colors } = useTheme();
  return (
    <RNView
      style={[
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 16,
        },
        style,
      ]}
      {...props}
    />
  );
}

export function ThemedText({ style, variant = 'text', ...props }) {
  const { colors } = useTheme();
  const color = variant === 'subtext' ? colors.subtext : colors.text;
  return <RNText style={[{ color }, style]} {...props} />;
}

export function ThemedScrollView({ style, contentContainerStyle, ...props }) {
  const { colors } = useTheme();
  return (
    <RNScrollView
      style={[{ backgroundColor: colors.background }, style]}
      contentContainerStyle={contentContainerStyle}
      {...props}
    />
  );
}

export function ThemedSafeArea({ style, ...props }) {
  const { colors } = useTheme();
  return <RNSafeAreaView style={[{ flex: 1, backgroundColor: colors.background }, style]} {...props} />;
}
