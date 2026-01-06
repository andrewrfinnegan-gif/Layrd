import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';

export default function RecommendationDetailScreen() {
  const route = useRoute();
  const { weatherTheme } = useTheme();
  const { recommendation } = route.params as any;

  if (!recommendation) {
    return (
      <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
        <Text style={{ color: weatherTheme.text }}>No recommendation data</Text>
      </View>
    );
  }

  const { outfit, explanation, proTips, warnings } = recommendation;

  return (
    <ScrollView style={[styles.container, { backgroundColor: weatherTheme.background }]}>
      <View style={styles.content}>
        {/* Explanation */}
        <View style={[styles.card, { backgroundColor: weatherTheme.surface }]}>
          <Text style={[styles.cardTitle, { color: weatherTheme.text }]}>
            Recommendation
          </Text>
          <Text style={[styles.explanation, { color: weatherTheme.textSecondary }]}>
            {explanation}
          </Text>
        </View>

        {/* Outfit Items */}
        <View style={styles.outfitSection}>
          <Text style={[styles.sectionTitle, { color: weatherTheme.text }]}>
            Your Outfit
          </Text>
          {outfit.map((item: any, index: number) => (
            <View
              key={item.item.id}
              style={[styles.itemCard, { backgroundColor: weatherTheme.surface }]}
            >
              <View style={styles.itemIcon}>
                <Icon name="shirt-outline" size={32} color={weatherTheme.primary} />
              </View>
              <View style={styles.itemInfo}>
                <Text style={[styles.itemName, { color: weatherTheme.text }]}>
                  {item.item.name}
                </Text>
                <Text style={[styles.itemCategory, { color: weatherTheme.textSecondary }]}>
                  {item.item.category}
                </Text>
                <Text style={[styles.itemReason, { color: weatherTheme.textSecondary }]}>
                  {item.reason}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Pro Tips */}
        {proTips && proTips.length > 0 && (
          <View style={[styles.card, { backgroundColor: weatherTheme.surface }]}>
            <View style={styles.cardHeader}>
              <Icon name="bulb-outline" size={24} color={weatherTheme.primary} />
              <Text style={[styles.cardTitle, { color: weatherTheme.text }]}>
                Pro Tips
              </Text>
            </View>
            {proTips.map((tip: string, index: number) => (
              <View key={index} style={styles.tipItem}>
                <Text style={[styles.bullet, { color: weatherTheme.primary }]}>•</Text>
                <Text style={[styles.tipText, { color: weatherTheme.textSecondary }]}>
                  {tip}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Warnings */}
        {warnings && warnings.length > 0 && (
          <View style={styles.warningsCard}>
            {warnings.map((warning: string, index: number) => (
              <View key={index} style={styles.warning}>
                <Icon name="warning" size={20} color="#FF3838" />
                <Text style={styles.warningText}>{warning}</Text>
              </View>
            ))}
          </View>
        )}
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
  card: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  explanation: {
    fontSize: 16,
    lineHeight: 24,
  },
  outfitSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  itemCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  itemIcon: {
    width: 56,
    height: 56,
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
    marginBottom: 2,
  },
  itemCategory: {
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  itemReason: {
    fontSize: 14,
    lineHeight: 20,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  bullet: {
    fontSize: 18,
    marginRight: 8,
    fontWeight: '600',
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  warningsCard: {
    padding: 16,
    backgroundColor: '#FFF3CD',
    borderRadius: 12,
    marginBottom: 16,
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
});
