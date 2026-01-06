import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

export default function SettingsScreen() {
  const { weatherTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
      <Text style={{ color: weatherTheme.text }}>Settings Screen - Coming Soon</Text>
      <Text style={{ color: weatherTheme.textSecondary, marginTop: 8 }}>
        Location, preferences, notifications, etc.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
});
