import { Stack, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

export default function SettingsScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Settings' }} />
      <Text variant="headlineMedium" style={{ color: 'white', marginBottom: 24 }}>
        Settings
      </Text>
      <Text style={{ color: 'white', marginBottom: 24 }}>
        This is a placeholder settings screen. Use the back button to test the stack transition!
      </Text>
      <Button mode="contained" onPress={() => router.back()}>
        <Text style={{ color: 'white' }}>Go Back</Text>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#151718',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
}); 