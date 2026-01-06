import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

export default function AddClothingScreen() {
  const navigation = useNavigation();
  const { weatherTheme } = useTheme();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('top');
  const [loading, setLoading] = useState(false);

  const categories = ['top', 'bottom', 'jacket', 'shoes', 'accessories'];

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter an item name');
      return;
    }

    try {
      setLoading(true);
      await api.post('/clothing', {
        name: name.trim(),
        category,
      });
      Alert.alert('Success', 'Item added to your closet');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error?.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: weatherTheme.background }]}>
      <View style={styles.content}>
        <Text style={[styles.label, { color: weatherTheme.text }]}>Item Name</Text>
        <TextInput
          style={[styles.input, { backgroundColor: weatherTheme.surface, color: weatherTheme.text }]}
          placeholder="e.g., Nike Dri-FIT Long Sleeve"
          placeholderTextColor={weatherTheme.textSecondary}
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { color: weatherTheme.text }]}>Category</Text>
        <View style={styles.categoryGrid}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                {
                  backgroundColor: category === cat ? weatherTheme.primary : weatherTheme.surface,
                },
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: category === cat ? '#FFFFFF' : weatherTheme.text },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: weatherTheme.primary }]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.saveButtonText}>
            {loading ? 'Saving...' : 'Save Item'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    height: 56,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  saveButton: {
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
