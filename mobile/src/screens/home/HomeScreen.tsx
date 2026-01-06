import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

interface WeatherData {
  temperature: number;
  feelsLike: number;
  condition: string;
  windSpeed: number;
  precipitation: number;
  humidity: number;
}

interface RecommendationItem {
  item: {
    id: string;
    name: string;
    category: string;
    imageUrl?: string;
  };
  reason: string;
}

interface Recommendation {
  outfit: RecommendationItem[];
  explanation: string;
  proTips: string[];
  warnings: string[];
  weatherSummary: WeatherData;
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const { weatherTheme, setWeatherBasedTheme } = useTheme();
  const { user } = useAuth();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRecommendation();
  }, []);

  const loadRecommendation = async () => {
    try {
      setLoading(true);
      const response = await api.get('/recommendations/today');
      const data = response.data.data;
      setRecommendation(data);
      setWeatherBasedTheme(data.weatherSummary.temperature);
    } catch (error: any) {
      console.error('Error loading recommendation:', error);
      // Handle error - maybe show location setup prompt
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRecommendation();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getWeatherIcon = (temp: number) => {
    if (temp > 75) return 'sunny';
    if (temp > 55) return 'partly-sunny';
    if (temp > 32) return 'cloud';
    return 'snow';
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: weatherTheme.text }]}>
            Loading your recommendation...
          </Text>
        </View>
      </View>
    );
  }

  if (!recommendation) {
    return (
      <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
        <View style={styles.emptyContainer}>
          <Icon name="location-outline" size={80} color={weatherTheme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: weatherTheme.text }]}>
            Location Not Set
          </Text>
          <Text style={[styles.emptyText, { color: weatherTheme.textSecondary }]}>
            Please set your location in settings to get personalized recommendations
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: weatherTheme.primary }]}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.buttonText}>Go to Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const { weatherSummary, outfit, warnings } = recommendation;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: weatherTheme.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Greeting */}
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: weatherTheme.text }]}>
          {getGreeting()}, {user?.name?.split(' ')[0]}!
        </Text>
        <Text style={[styles.subtitle, { color: weatherTheme.textSecondary }]}>
          Ready for tomorrow's run?
        </Text>
      </View>

      {/* Weather Card */}
      <View style={[styles.weatherCard, { backgroundColor: weatherTheme.surface }]}>
        <View style={styles.weatherHeader}>
          <Icon
            name={getWeatherIcon(weatherSummary.temperature)}
            size={60}
            color={weatherTheme.primary}
          />
          <View style={styles.weatherInfo}>
            <Text style={[styles.temperature, { color: weatherTheme.text }]}>
              {Math.round(weatherSummary.temperature)}°F
            </Text>
            <Text style={[styles.feelsLike, { color: weatherTheme.textSecondary }]}>
              Feels like {Math.round(weatherSummary.feelsLike)}°
            </Text>
            <Text style={[styles.condition, { color: weatherTheme.textSecondary }]}>
              {weatherSummary.condition}
            </Text>
          </View>
        </View>

        <View style={styles.weatherDetails}>
          <View style={styles.weatherDetail}>
            <Icon name="speedometer-outline" size={20} color={weatherTheme.textSecondary} />
            <Text style={[styles.weatherDetailText, { color: weatherTheme.textSecondary }]}>
              {Math.round(weatherSummary.windSpeed)} mph wind
            </Text>
          </View>
          <View style={styles.weatherDetail}>
            <Icon name="water-outline" size={20} color={weatherTheme.textSecondary} />
            <Text style={[styles.weatherDetailText, { color: weatherTheme.textSecondary }]}>
              {weatherSummary.humidity}% humidity
            </Text>
          </View>
          {weatherSummary.precipitation > 30 && (
            <View style={styles.weatherDetail}>
              <Icon name="rainy-outline" size={20} color={weatherTheme.textSecondary} />
              <Text style={[styles.weatherDetailText, { color: weatherTheme.textSecondary }]}>
                {weatherSummary.precipitation}% rain chance
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Warnings */}
      {warnings && warnings.length > 0 && (
        <View style={styles.warningsCard}>
          {warnings.map((warning, index) => (
            <View key={index} style={styles.warning}>
              <Icon name="warning" size={20} color="#FF3838" />
              <Text style={styles.warningText}>{warning}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Outfit Preview */}
      <View style={styles.outfitSection}>
        <Text style={[styles.sectionTitle, { color: weatherTheme.text }]}>
          What to Wear Tomorrow
        </Text>

        <View style={styles.outfitGrid}>
          {outfit.slice(0, 4).map((item) => (
            <View
              key={item.item.id}
              style={[styles.outfitItem, { backgroundColor: weatherTheme.surface }]}
            >
              <View style={styles.itemPlaceholder}>
                <Icon name="shirt-outline" size={40} color={weatherTheme.primary} />
              </View>
              <Text
                style={[styles.itemName, { color: weatherTheme.text }]}
                numberOfLines={2}
              >
                {item.item.name}
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.detailButton, { backgroundColor: weatherTheme.primary }]}
          onPress={() => navigation.navigate('RecommendationDetail', { recommendation })}
        >
          <Text style={styles.detailButtonText}>See Full Details</Text>
          <Icon name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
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
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 24,
    paddingTop: 16,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  weatherCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  weatherInfo: {
    marginLeft: 16,
    flex: 1,
  },
  temperature: {
    fontSize: 48,
    fontWeight: '700',
  },
  feelsLike: {
    fontSize: 16,
    marginTop: 4,
  },
  condition: {
    fontSize: 16,
    textTransform: 'capitalize',
    marginTop: 2,
  },
  weatherDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  weatherDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  weatherDetailText: {
    fontSize: 14,
  },
  warningsCard: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    backgroundColor: '#FFF3CD',
    borderRadius: 12,
    gap: 8,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#856404',
  },
  outfitSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  outfitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  outfitItem: {
    width: '47%',
    padding: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  itemPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 26,
    gap: 8,
  },
  detailButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
