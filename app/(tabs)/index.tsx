import { StyleSheet, View } from 'react-native';
import { SleepTracker } from '@/components/sleep-tracker';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <SleepTracker />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
