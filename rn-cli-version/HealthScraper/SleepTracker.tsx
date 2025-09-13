import React, { useEffect } from 'react';
import {
  Alert,
  StyleSheet,
  Text
} from 'react-native';
import AppleHealthKit, { HealthKitPermissions, HealthValue } from 'react-native-health';

export function SleepTracker() {


  useEffect(() => {
    if (AppleHealthKit) {
      const permissions = {
        permissions: {
          read: [AppleHealthKit.Constants.Permissions.HeartRate],
          write: [AppleHealthKit.Constants.Permissions.Steps],
        },
      } as HealthKitPermissions
    AppleHealthKit.initHealthKit(permissions, (error: string) => {
      /* Called after we receive a response from the system */
    
      if (error) {
        console.log('[ERROR] Cannot grant permissions!')
      }
    
      /* Can now read or write to HealthKit */
    
      const options = {
        startDate: new Date(2020, 1, 1).toISOString(),
      }

      Alert.alert("bingo")
    
      AppleHealthKit.getHeartRateSamples(
        options,
        (callbackError: string, results: HealthValue[]) => {
          /* Samples are now collected from HealthKit */
        },
      )
    })
  }
  }, [AppleHealthKit])
  
  return (
    <Text>Hello</Text>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
    color: '#000',
  },
  sleepList: {
    gap: 12,
  },
  sleepCard: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#f8f8f8',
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
    color: '#666',
  },
  dayNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 2,
    color: '#000',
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
    color: '#000',
  },
  timeContainer: {
    marginTop: 4,
  },
  sleepTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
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
    color: '#000',
  },
  messageText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    color: '#666',
  },
  permissionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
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
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});