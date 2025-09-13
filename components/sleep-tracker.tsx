import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSleepData } from '@/hooks/use-sleep-data';
import { healthKitService } from '@/services/healthkit';
import React, { useCallback } from 'react';
import {
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export function SleepTracker() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const {
    sleepData,
    isLoading,
    error,
    isHealthKitAvailable,
    hasPermissions,
    requestPermissions,
    refreshData,
  } = useSleepData();

  const handlePermissionRequest = useCallback(async () => {
    if (hasPermissions === false) {
      Alert.alert(
        'HealthKit Permissions',
        'To view your sleep data, please enable HealthKit permissions in Settings > Privacy & Security > Health > health-scraper.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Try Again', onPress: requestPermissions },
        ]
      );
    } else {
      await requestPermissions();
    }
  }, [hasPermissions, requestPermissions]);

  const renderSleepCard = (sleep: any, index: number) => {
    const date = new Date(sleep.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNumber = date.getDate();

    return (
      <View key={index} style={[styles.sleepCard, { backgroundColor: colors.background }]}>
        <View style={styles.dateContainer}>
          <Text style={[styles.dayName, { color: colors.text }]}>{dayName}</Text>
          <Text style={[styles.dayNumber, { color: colors.text }]}>{dayNumber}</Text>
        </View>

        <View style={styles.sleepInfo}>
          {sleep.totalSleepTime && (
            <View style={styles.durationContainer}>
              <IconSymbol name="moon.stars.fill" size={20} color={colors.tint} />
              <Text style={[styles.duration, { color: colors.text }]}>
                {healthKitService.formatSleepDuration(sleep.totalSleepTime)}
              </Text>
            </View>
          )}

          {sleep.sleepStart && sleep.sleepEnd && (
            <View style={styles.timeContainer}>
              <Text style={[styles.sleepTime, { color: colors.icon }]}>
                {healthKitService.formatTime(sleep.sleepStart)} - {healthKitService.formatTime(sleep.sleepEnd)}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderContent = () => {
    if (!isHealthKitAvailable) {
      const isExpoGo = __DEV__ && Platform.OS === 'ios';

      return (
        <View style={styles.messageContainer}>
          <Text>isHealthKitAvailable: {isHealthKitAvailable.toString()}</Text>
          <IconSymbol name="exclamationmark.triangle" size={48} color={colors.icon} />
          <Text style={[styles.messageTitle, { color: colors.text }]}>
            {isExpoGo ? 'Development Mode' : 'HealthKit Not Available'}
          </Text>
          <Text style={[styles.messageText, { color: colors.icon }]}>
            {isExpoGo
              ? 'HealthKit requires a custom development client. To test with real data, build a development client using EAS Build.'
              : 'HealthKit is only available on iOS devices with Health app installed.'
            }
          </Text>
          {isExpoGo && (
            <Text style={[styles.codeText, { color: colors.icon }]}>
              Run: npx eas build --profile development --platform ios
            </Text>
          )}
        </View>
      );
    }

    if (hasPermissions === false) {
      return (
        <View style={styles.messageContainer}>
          <IconSymbol name="lock.fill" size={48} color={colors.icon} />
          <Text style={[styles.messageTitle, { color: colors.text }]}>
            Permissions Required
          </Text>
          <Text style={[styles.messageText, { color: colors.icon }]}>
            This app needs access to your Health data to display sleep information.
          </Text>
          <TouchableOpacity
            style={[styles.permissionButton, { backgroundColor: colors.tint }]}
            onPress={handlePermissionRequest}
          >
            <Text style={styles.permissionButtonText}>Grant Permissions</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.messageContainer}>
          <IconSymbol name="exclamationmark.circle" size={48} color="#FF6B6B" />
          <Text style={[styles.messageTitle, { color: colors.text }]}>
            Error Loading Sleep Data
          </Text>
          <Text style={[styles.messageText, { color: colors.icon }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.tint }]}
            onPress={refreshData}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (sleepData.length === 0 && !isLoading) {
      return (
        <View style={styles.messageContainer}>
          <IconSymbol name="moon.zzz" size={48} color={colors.icon} />
          <Text style={[styles.messageTitle, { color: colors.text }]}>
            No Sleep Data Found
          </Text>
          <Text style={[styles.messageText, { color: colors.icon }]}>
            No sleep data available for the past 7 days. Make sure you&apos;re wearing your Apple Watch or using Sleep Focus on your iPhone.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.sleepList}>
        {sleepData.map(renderSleepCard)}
      </View>
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={refreshData}
          tintColor={colors.tint}
        />
      }
    >
      <View style={styles.header}>
        <IconSymbol name="moon.stars.fill" size={32} color={colors.tint} />
        <Text style={[styles.title, { color: colors.text }]}>Sleep Tracker</Text>
      </View>

      {renderContent()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  sleepList: {
    gap: 12,
  },
  sleepCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateContainer: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 40,
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    opacity: 0.7,
  },
  dayNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 2,
  },
  sleepInfo: {
    flex: 1,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  duration: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  timeContainer: {
    marginTop: 4,
  },
  sleepTime: {
    fontSize: 14,
    fontWeight: '500',
  },
  messageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  messageTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  messageText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  permissionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  codeText: {
    fontSize: 14,
    fontFamily: 'monospace',
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
    borderRadius: 8,
    textAlign: 'center',
  },
});