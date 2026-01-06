import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

export default function ClothingDetailScreen() {
  const { weatherTheme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
      <Text style={{ color: weatherTheme.text }}>Clothing Detail Screen - Coming Soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
