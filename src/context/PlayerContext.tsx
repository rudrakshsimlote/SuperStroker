import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PlayerProfile } from '../models/PlayerProfile';
import { GameResult } from '../models/GameResult';
import { StorageService } from '../services/StorageService';
import { ProgressService } from '../services/ProgressService';
import { getAllBadges } from '../models/Badge';
import { getEquipmentById } from '../models/SuperheroEquipment';
import { useAchievementNotification } from './AchievementNotificationContext';
import { Achievement } from '../components/AchievementNotification';

// All 6 BE FAST games that must be completed
const ALL_BEFAST_GAMES = [
  'balance_challenge',
  'eyes_challenge',
  'face_detective',
  'arms_challenge',
  'speech_challenge',
  'time_challenge', // Time challenge (Find the Phone game)
];

interface PlayerContextType {
  profile: PlayerProfile | null;
  isLoading: boolean;
  hasProfile: boolean;
  createPlayer: (name: string, avatarId: string, address?: string, phone?: string) => Promise<void>;
  completeGame: (result: GameResult) => Promise<boolean>; // Returns true if all games completed
  changeAvatar: (avatarId: string) => Promise<void>;
  resetProgress: () => Promise<void>;
  getHighScore: (gameType: string) => number;
  hasBadge: (badgeId: string) => boolean;
  hasCompletedAllGames: () => boolean;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

interface PlayerProviderProps {
  children: ReactNode;
}

export const PlayerProvider: React.FC<PlayerProviderProps> = ({ children }) => {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showAchievements } = useAchievementNotification();

  // Load profile on mount
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const loadedProfile = await StorageService.loadProfile();
      setProfile(loadedProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createPlayer = async (name: string, avatarId: string, address?: string, phone?: string) => {
    try {
      const newProfile = await StorageService.createProfile(name, avatarId, address, phone);
      setProfile(newProfile);
    } catch (error) {
      console.error('Error creating player:', error);
      throw error;
    }
  };

  const hasCompletedAllGames = (): boolean => {
    if (!profile) return false;

    // Check if all 6 BE FAST games have been played (have scores)
    return ALL_BEFAST_GAMES.every(gameType =>
      profile.gameScores[gameType] !== undefined && profile.gameScores[gameType] > 0
    );
  };

  const completeGame = async (result: GameResult): Promise<boolean> => {
    if (!profile) return false;

    try {
      // Get newly earned badges and equipment BEFORE updating profile
      const newBadgeIds = ProgressService.getNewBadgesFromResult(profile, result);
      const newEquipment = ProgressService.getNewEquipmentFromResult(profile, result);

      // Update profile
      const updatedProfile = await ProgressService.updateProfileWithGameResult(
        profile,
        result
      );
      setProfile(updatedProfile);

      // Check if all games are now completed
      const allGamesComplete = ALL_BEFAST_GAMES.every(gameType =>
        updatedProfile.gameScores[gameType] !== undefined && updatedProfile.gameScores[gameType] > 0
      );

      // Add special badge if all games completed for first time
      const isFirstTimeComplete = allGamesComplete && !profile.badgesEarned.includes('grandma_savior');

      // Show achievement notifications
      const achievements: Achievement[] = [];

      // Add badge notifications
      const allBadges = getAllBadges();
      for (const badgeId of newBadgeIds) {
        const badge = allBadges.find(b => b.id === badgeId);
        if (badge) {
          achievements.push({
            id: badge.id,
            name: badge.name,
            description: badge.description,
            icon: badge.icon,
            type: 'badge',
          });
        }
      }

      // Add equipment notification
      if (newEquipment) {
        const equipment = getEquipmentById(newEquipment.equipmentId);
        if (equipment) {
          achievements.push({
            id: equipment.id,
            name: newEquipment.isFlawless ? `Shiny ${equipment.name}` : equipment.name,
            description: newEquipment.isFlawless
              ? `Flawless completion! ${equipment.description}`
              : equipment.description,
            icon: equipment.icon,
            type: newEquipment.isFlawless ? 'flawless' : 'equipment',
          });
        }
      }

      // Add special achievement for completing all games
      if (isFirstTimeComplete) {
        achievements.push({
          id: 'grandma_savior',
          name: "Grandma's Savior",
          description: 'Completed the full BE FAST training!',
          icon: 'heart',
          type: 'badge',
        });

        // Update the badge in profile
        if (!updatedProfile.badgesEarned.includes('grandma_savior')) {
          updatedProfile.badgesEarned.push('grandma_savior');
          await StorageService.saveProfile(updatedProfile);
          setProfile(updatedProfile);
        }
      }

      // Show all achievements
      if (achievements.length > 0) {
        showAchievements(achievements);
      }

      // Return whether this completion means all games are done
      return isFirstTimeComplete;
    } catch (error) {
      console.error('Error completing game:', error);
      throw error;
    }
  };

  const changeAvatar = async (avatarId: string) => {
    if (!profile) return;

    try {
      const updatedProfile = { ...profile, avatarId };
      await StorageService.saveProfile(updatedProfile);
      setProfile(updatedProfile);
    } catch (error) {
      console.error('Error changing avatar:', error);
      throw error;
    }
  };

  const resetProgress = async () => {
    try {
      await StorageService.resetProgress();
      setProfile(null);
    } catch (error) {
      console.error('Error resetting progress:', error);
      throw error;
    }
  };

  const getHighScore = (gameType: string): number => {
    return profile?.gameScores[gameType] || 0;
  };

  const hasBadge = (badgeId: string): boolean => {
    return profile?.badgesEarned.includes(badgeId) || false;
  };

  const value: PlayerContextType = {
    profile,
    isLoading,
    hasProfile: profile !== null,
    createPlayer,
    completeGame,
    changeAvatar,
    resetProgress,
    getHighScore,
    hasBadge,
    hasCompletedAllGames,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = (): PlayerContextType => {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
