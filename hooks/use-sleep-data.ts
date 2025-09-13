import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { healthKitService, SleepData } from '../services/healthkit';

export interface UseSleepDataReturn {
  sleepData: SleepData[];
  isLoading: boolean;
  error: string | null;
  isHealthKitAvailable: boolean;
  hasPermissions: boolean | null;
  requestPermissions: () => Promise<void>;
  refreshData: () => Promise<void>;
}

export function useSleepData(daysBack: number = 7): UseSleepDataReturn {
  const [sleepData, setSleepData] = useState<SleepData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isHealthKitAvailable, setIsHealthKitAvailable] = useState(false);
  const [hasPermissions, setHasPermissions] = useState<boolean | null>(null);

  const checkAvailability = useCallback(async () => {
    if (Platform.OS !== 'ios') {
      setIsHealthKitAvailable(false);
      setError('HealthKit is only available on iOS devices');
      setIsLoading(false);
      return;
    }

    try {
      const available = await healthKitService.checkAvailability();
      setIsHealthKitAvailable(available);

      if (!available) {
        setError('HealthKit is not available on this device');
        setIsLoading(false);
      }
    } catch (err) {
      setError('Failed to check HealthKit availability');
      setIsLoading(false);
    }
  }, []);

  const requestPermissions = useCallback(async () => {
    if (!isHealthKitAvailable) {
      return;
    }

    try {
      setError(null);
      const granted = await healthKitService.requestPermissions();
      setHasPermissions(granted);

      if (!granted) {
        setError('HealthKit permissions were not granted. Please enable them in Settings > Privacy & Security > Health.');
      }
    } catch (err) {
      setError('Failed to request HealthKit permissions');
      setHasPermissions(false);
    }
  }, [isHealthKitAvailable]);

  const loadSleepData = useCallback(async () => {
    if (!isHealthKitAvailable || hasPermissions === false) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const data = await healthKitService.getSleepData(daysBack);
      setSleepData(data);
    } catch (err) {
      setError('Failed to load sleep data from HealthKit');
      setSleepData([]);
    } finally {
      setIsLoading(false);
    }
  }, [isHealthKitAvailable, hasPermissions, daysBack]);

  const refreshData = useCallback(async () => {
    await loadSleepData();
  }, [loadSleepData]);

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  useEffect(() => {
    if (isHealthKitAvailable && hasPermissions === null) {
      // Auto-request permissions when HealthKit is available
      requestPermissions();
    }
  }, [isHealthKitAvailable, hasPermissions, requestPermissions]);

  useEffect(() => {
    if (hasPermissions === true) {
      loadSleepData();
    } else if (hasPermissions === false) {
      setIsLoading(false);
    }
  }, [hasPermissions, loadSleepData]);

  return {
    sleepData,
    isLoading,
    error,
    isHealthKitAvailable,
    hasPermissions,
    requestPermissions,
    refreshData,
  };
}