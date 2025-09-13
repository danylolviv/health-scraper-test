import { Platform } from 'react-native';

// Conditional import for HealthKit to handle Expo Go compatibility
let HealthKit: any = null;
let HKAuthorizationRequestStatus: any = {};
let HKCategoryTypeIdentifier: any = {};
let HKCategoryValueSleepAnalysis: any = {};

try {
  // Only import HealthKit if we're not in Expo Go
  if (Platform.OS === 'ios' && !__DEV__) {
    const healthKitModule = require('@kingstinct/react-native-healthkit');
    HealthKit = healthKitModule.default;
    HKAuthorizationRequestStatus = healthKitModule.HKAuthorizationRequestStatus;
    HKCategoryTypeIdentifier = healthKitModule.HKCategoryTypeIdentifier;
    HKCategoryValueSleepAnalysis = healthKitModule.HKCategoryValueSleepAnalysis;
  }
} catch (error) {
  console.warn('HealthKit not available - running in Expo Go or development mode');
}

export interface SleepData {
  date: string;
  sleepStart?: Date;
  sleepEnd?: Date;
  totalSleepTime?: number; // in minutes
  sleepSamples: {
    startDate: Date;
    endDate: Date;
    value: any; // Using any to handle when HealthKit isn't available
    duration: number; // in minutes
  }[];
}

export class HealthKitService {
  private static instance: HealthKitService;

  private constructor() {}

  public static getInstance(): HealthKitService {
    if (!HealthKitService.instance) {
      HealthKitService.instance = new HealthKitService();
    }
    return HealthKitService.instance;
  }

  async checkAvailability(): Promise<boolean> {
    if (Platform.OS !== 'ios' || !HealthKit) {
      return false;
    }

    try {
      return await HealthKit.isHealthDataAvailable();
    } catch (error) {
      console.error('Error checking HealthKit availability:', error);
      return false;
    }
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS !== 'ios' || !HealthKit) {
      return false;
    }

    try {
      const permissions = {
        read: [
          HKCategoryTypeIdentifier.sleepAnalysis,
        ],
      };

      const result = await HealthKit.requestAuthorization(permissions);
      return result === HKAuthorizationRequestStatus.unnecessary ||
             result === HKAuthorizationRequestStatus.shouldRequest;
    } catch (error) {
      console.error('Error requesting HealthKit permissions:', error);
      return false;
    }
  }

  async getSleepData(daysBack: number = 7): Promise<SleepData[]> {
    if (Platform.OS !== 'ios' || !HealthKit) {
      return [];
    }

    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - daysBack);

      const sleepSamples = await HealthKit.queryCategorySamples(
        HKCategoryTypeIdentifier.sleepAnalysis,
        {
          from: startDate.toISOString(),
          to: endDate.toISOString(),
        }
      );

      return this.processSleepSamples(sleepSamples);
    } catch (error) {
      console.error('Error fetching sleep data:', error);
      return [];
    }
  }

  private processSleepSamples(samples: any[]): SleepData[] {
    // Group samples by date
    const sleepDataByDate = new Map<string, SleepData>();

    samples.forEach(sample => {
      const sampleDate = new Date(sample.startDate);
      const dateKey = sampleDate.toISOString().split('T')[0]; // YYYY-MM-DD format

      if (!sleepDataByDate.has(dateKey)) {
        sleepDataByDate.set(dateKey, {
          date: dateKey,
          sleepSamples: [],
        });
      }

      const sleepData = sleepDataByDate.get(dateKey)!;
      const duration = (new Date(sample.endDate).getTime() - new Date(sample.startDate).getTime()) / (1000 * 60); // minutes

      sleepData.sleepSamples.push({
        startDate: new Date(sample.startDate),
        endDate: new Date(sample.endDate),
        value: sample.value as HKCategoryValueSleepAnalysis,
        duration,
      });
    });

    // Process each day's sleep data
    const result: SleepData[] = [];

    sleepDataByDate.forEach(dayData => {
      // Filter for actual sleep (not awake periods)
      // Handle case where HealthKit constants aren't available
      const sleepValues = HKCategoryValueSleepAnalysis.asleepCore ? [
        HKCategoryValueSleepAnalysis.asleepCore,
        HKCategoryValueSleepAnalysis.asleepDeep,
        HKCategoryValueSleepAnalysis.asleepREM,
        HKCategoryValueSleepAnalysis.asleep
      ] : [0, 1, 2, 3]; // Fallback values

      const sleepSamples = dayData.sleepSamples.filter(
        sample => sleepValues.includes(sample.value)
      );

      if (sleepSamples.length > 0) {
        // Sort by start time
        sleepSamples.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

        const sleepStart = sleepSamples[0].startDate;
        const sleepEnd = sleepSamples[sleepSamples.length - 1].endDate;
        const totalSleepTime = sleepSamples.reduce((total, sample) => total + sample.duration, 0);

        result.push({
          ...dayData,
          sleepStart,
          sleepEnd,
          totalSleepTime,
          sleepSamples: dayData.sleepSamples, // Include all samples (including awake periods)
        });
      }
    });

    // Sort by date (most recent first)
    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  formatSleepDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);

    if (hours === 0) {
      return `${mins}m`;
    } else if (mins === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${mins}m`;
    }
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
}

export const healthKitService = HealthKitService.getInstance();