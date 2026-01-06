import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';

interface WeatherTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
}

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  weatherTheme: WeatherTheme;
  setWeatherBasedTheme: (temperature: number) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Weather-based color palettes
const getWeatherTheme = (temperature: number, isDark: boolean): WeatherTheme => {
  const baseTheme = {
    background: isDark ? '#121212' : '#FAFAFA',
    surface: isDark ? '#1E1E1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1A1A1A',
    textSecondary: isDark ? '#B0B0B0' : '#7A7A7A',
  };

  if (temperature > 75) {
    // Hot
    return {
      ...baseTheme,
      primary: '#FF6B35',
      secondary: '#FFA737',
      accent: '#FFD23F',
    };
  } else if (temperature > 65) {
    // Warm
    return {
      ...baseTheme,
      primary: '#F7931E',
      secondary: '#FDB462',
      accent: '#FFCC5C',
    };
  } else if (temperature > 55) {
    // Mild - Perfect running weather
    return {
      ...baseTheme,
      primary: '#4ECDC4',
      secondary: '#44A5A5',
      accent: '#95E1D3',
    };
  } else if (temperature > 45) {
    // Cool
    return {
      ...baseTheme,
      primary: '#6C5CE7',
      secondary: '#A29BFE',
      accent: '#74B9FF',
    };
  } else if (temperature > 32) {
    // Cold
    return {
      ...baseTheme,
      primary: '#0984E3',
      secondary: '#74B9FF',
      accent: '#DFE6E9',
    };
  } else {
    // Freezing
    return {
      ...baseTheme,
      primary: '#2D3436',
      secondary: '#636E72',
      accent: '#B2BEC3',
    };
  }
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemColorScheme === 'dark');
  const [weatherTheme, setWeatherTheme] = useState<WeatherTheme>(
    getWeatherTheme(65, isDark) // Default to mild/perfect weather
  );

  useEffect(() => {
    setIsDark(systemColorScheme === 'dark');
  }, [systemColorScheme]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const setWeatherBasedTheme = (temperature: number) => {
    const newTheme = getWeatherTheme(temperature, isDark);
    setWeatherTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, weatherTheme, setWeatherBasedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
