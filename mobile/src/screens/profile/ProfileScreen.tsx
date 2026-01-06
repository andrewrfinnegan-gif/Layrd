import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const { weatherTheme } = useTheme();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <View style={[styles.container, { backgroundColor: weatherTheme.background }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: weatherTheme.primary }]}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.name, { color: weatherTheme.text }]}>{user?.name}</Text>
          <Text style={[styles.email, { color: weatherTheme.textSecondary }]}>
            {user?.email}
          </Text>
        </View>

        <View style={styles.menu}>
          <TouchableOpacity
            style={[styles.menuItem, { backgroundColor: weatherTheme.surface }]}
            onPress={() => navigation.navigate('Settings')}
          >
            <Icon name="settings-outline" size={24} color={weatherTheme.text} />
            <Text style={[styles.menuText, { color: weatherTheme.text }]}>Settings</Text>
            <Icon name="chevron-forward" size={24} color={weatherTheme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { backgroundColor: weatherTheme.surface }]}
            onPress={handleLogout}
          >
            <Icon name="log-out-outline" size={24} color="#FF3838" />
            <Text style={[styles.menuText, { color: '#FF3838' }]}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  name: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
  },
  menu: {
    gap: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
});
