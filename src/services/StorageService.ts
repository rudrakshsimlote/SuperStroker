import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlayerProfile, createDefaultProfile } from '../models/PlayerProfile';

const PROFILE_KEY = 'player_profile';

export class StorageService {
  /**
   * Save player profile to AsyncStorage
   */
  static async saveProfile(profile: PlayerProfile): Promise<void> {
    try {
      const profileJson = JSON.stringify(profile);
      await AsyncStorage.setItem(PROFILE_KEY, profileJson);
    } catch (error) {
      console.error('Error saving profile:', error);
      throw error;
    }
  }

  /**
   * Load player profile from AsyncStorage
   */
  static async loadProfile(): Promise<PlayerProfile | null> {
    try {
      const profileJson = await AsyncStorage.getItem(PROFILE_KEY);

      if (!profileJson) {
        return null;
      }

      const profile = JSON.parse(profileJson) as PlayerProfile;

      // Migration: Add equipment field if it doesn't exist
      if (!profile.equipment) {
        profile.equipment = {
          unlockedEquipment: [],
          flawlessEquipment: [],
        };
        // Save migrated profile
        await this.saveProfile(profile);
      }

      return profile;
    } catch (error) {
      console.error('Error loading profile:', error);
      return null;
    }
  }

  /**
   * Create a new player profile
   */
  static async createProfile(
    name: string,
    avatarId: string,
    address?: string,
    phone?: string
  ): Promise<PlayerProfile> {
    const profile: PlayerProfile = {
      ...createDefaultProfile(),
      name,
      avatarId,
      address,
      phone,
      lastPlayedDate: new Date().toISOString(),
    };

    await this.saveProfile(profile);
    return profile;
  }

  /**
   * Reset progress (for testing or reset functionality)
   */
  static async resetProgress(): Promise<void> {
    try {
      await AsyncStorage.removeItem(PROFILE_KEY);
    } catch (error) {
      console.error('Error resetting progress:', error);
      throw error;
    }
  }

  /**
   * Check if a profile exists
   */
  static async hasProfile(): Promise<boolean> {
    try {
      const profile = await this.loadProfile();
      return profile !== null;
    } catch (error) {
      return false;
    }
  }
}
