import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';

// Custom Naturely theme colors
const naturelyLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#4A7C59', // Forest green
    secondary: '#8B9D83', // Sage green
    tertiary: '#A8C69F', // Light sage
    surface: '#1A1F1A', // Changed from #F5F7F2 to dark grey to match previous box backgrounds
    background: '#151718', // Changed from #FFFFFF to dark
  },
};

const naturelyDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#6B8E76', // Lighter forest green for dark mode
    secondary: '#9BAF93', // Lighter sage for dark mode
    tertiary: '#B8D4AF', // Lighter sage for dark mode
    surface: '#1A1F1A', // Dark sage
    background: '#0F1410', // Very dark green
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <PaperProvider theme={colorScheme === 'dark' ? naturelyDarkTheme : naturelyLightTheme}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{
          animation: 'fade',
        }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </PaperProvider>
  );
}
