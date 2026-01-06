import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';

interface ClothingItem {
  id: string;
  name: string;
  category: string;
  brand_name?: string;
  image_url?: string;
  favorite: boolean;
}

export default function ClosetScreen() {
  const navigation = useNavigation();
  const { weatherTheme } = useTheme();
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCloset();
  }, []);

  const loadCloset = async () => {
    try {
      setLoading(true);
      const response = await api.get('/clothing');
      setItems(response.data.data);
    } catch (error) {
      console.error('Error loading closet:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCloset();
  };

  const renderItem = ({ item }: { item: ClothingItem }) => (
    <TouchableOpacity
      style={[styles.itemCard, { backgroundColor: weatherTheme.surface }]}
      onPress={() => navigation.navigate('ClothingDetail', { itemId: item.id })}
    >
      <View style={styles.itemImage}>
        <Icon name="shirt-outline" size={40} color={weatherTheme.primary} />
      </View>
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: weatherTheme.text }]} numberOfLines={2}>
          {item.name}
        </Text>
        {item.brand_name && (
          <Text style={[styles.itemBrand, { color: weatherTheme.textSecondary }]}>
            {item.brand_name}
          </Text>
        )}
        <Text style={[styles.itemCategory, { color: weatherTheme.textSecondary }]}>
          {item.category}
        </Text>
      </View>
      {item.favorite && (
        <Icon name="heart" size={20} color="#FF3838" />
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: weatherTheme.text }]}>
            Loading your closet...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="shirt-outline" size={80} color={weatherTheme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: weatherTheme.text }]}>
            Your Closet is Empty
          </Text>
          <Text style={[styles.emptyText, { color: weatherTheme.textSecondary }]}>
            Add your running gear to get personalized recommendations
          </Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: weatherTheme.primary }]}
            onPress={() => navigation.navigate('AddClothing')}
          >
            <Text style={styles.addButtonText}>Add Your First Item</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
          <TouchableOpacity
            style={[styles.fab, { backgroundColor: weatherTheme.primary }]}
            onPress={() => navigation.navigate('AddClothing')}
          >
            <Icon name="add" size={32} color="#FFFFFF" />
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  itemCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemBrand: {
    fontSize: 14,
    marginBottom: 2,
  },
  itemCategory: {
    fontSize: 12,
    textTransform: 'uppercase',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  addButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
