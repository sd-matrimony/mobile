import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import 'react-native-reanimated';
import './global.css';

import { useColorScheme } from '@/hooks/use-color-scheme';

function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-xl font-bold text-blue-500">
          Welcome to Nativewind!
        </Text>
      </View>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default RootLayout
