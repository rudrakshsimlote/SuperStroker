/**
 * Equipment Unlock and Certificate Helper
 *
 * Utility functions to help games navigate to equipment unlock screen
 * and certificate screen when appropriate
 */

import { NavigationProp } from '@react-navigation/native';
import { PlayerProfile } from '../models/PlayerProfile';
import { GameResult } from '../models/GameResult';
import { ProgressService } from '../services/ProgressService';

export interface EquipmentUnlockInfo {
  shouldShowUnlock: boolean;
  equipmentId?: string;
  isFlawless?: boolean;
  isUpgrade?: boolean;
}

/**
 * Check if a game result should show equipment unlock screen
 */
export const checkForEquipmentUnlock = (
  profile: PlayerProfile,
  result: GameResult
): EquipmentUnlockInfo => {
  const newEquipment = ProgressService.getNewEquipmentFromResult(profile, result);

  if (!newEquipment) {
    return { shouldShowUnlock: false };
  }

  const alreadyUnlocked = profile.equipment.unlockedEquipment.includes(newEquipment.equipmentId);
  const isUpgrade = alreadyUnlocked && newEquipment.isFlawless;

  return {
    shouldShowUnlock: true,
    equipmentId: newEquipment.equipmentId,
    isFlawless: newEquipment.isFlawless,
    isUpgrade,
  };
};

/**
 * Navigate to equipment unlock screen if equipment was earned
 * Returns true if navigation occurred
 *
 * Call this after game completion and profile update
 */
export const handleEquipmentUnlock = (
  navigation: NavigationProp<any>,
  profile: PlayerProfile,
  result: GameResult
): boolean => {
  const unlockInfo = checkForEquipmentUnlock(profile, result);

  if (unlockInfo.shouldShowUnlock && unlockInfo.equipmentId) {
    // Navigate to equipment unlock screen
    setTimeout(() => {
      navigation.navigate('EquipmentUnlock', {
        equipmentId: unlockInfo.equipmentId,
        isFlawless: unlockInfo.isFlawless || false,
        isUpgrade: unlockInfo.isUpgrade || false,
      });
    }, 500); // Small delay to let other animations complete

    return true;
  }

  return false;
};

/**
 * Navigate to certificate screen if all games completed for the first time
 * Returns true if navigation occurred
 *
 * Call this after completeGame returns true
 */
export const handleCertificateNavigation = (
  navigation: NavigationProp<any>,
  allGamesJustCompleted: boolean
): boolean => {
  if (allGamesJustCompleted) {
    // Navigate to certificate screen
    setTimeout(() => {
      navigation.navigate('Certificate');
    }, 2000); // Delay to let achievement notification show

    return true;
  }

  return false;
};

/**
 * Get flawless criteria message for a specific game
 */
export const getFlawlessCriteriaMessage = (gameType: string): string => {
  switch (gameType) {
    case 'balance_challenge':
      return 'Complete without any wobbles!';
    case 'eyes_challenge':
      return 'Clear all hazards perfectly!';
    case 'face_detective':
      return 'Perfect score with no mistakes!';
    case 'arms_challenge':
      return 'Catch all 10 spoons without dropping!';
    case 'speech_challenge':
      return 'Perfect completion!';
    case 'time_challenge':
    case 'find_the_phone':
      return 'Call 911 in under 10 seconds!';
    default:
      return 'Perfect performance!';
  }
};
