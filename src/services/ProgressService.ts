import { PlayerProfile, calculateLevel } from '../models/PlayerProfile';
import { GameResult, isPerfect } from '../models/GameResult';
import { getAllBadges } from '../models/Badge';
import { StorageService } from './StorageService';
import { unlockEquipment, getEquipmentByGameType, SUPERHERO_EQUIPMENT } from '../models/SuperheroEquipment';

export class ProgressService {
  /**
   * Update profile with game result
   */
  static async updateProfileWithGameResult(
    profile: PlayerProfile,
    result: GameResult
  ): Promise<PlayerProfile> {
    // Calculate new points
    const newPoints = profile.totalPoints + result.pointsEarned;
    const newLevel = calculateLevel(newPoints);

    // Update game scores
    const updatedScores = { ...profile.gameScores };
    const currentHighScore = updatedScores[result.gameType];
    // Always record first completion, or update if it's a new high score
    if (currentHighScore === undefined || result.score > currentHighScore) {
      updatedScores[result.gameType] = result.score;
    }

    // Check for new badges
    const newBadges = this.checkForNewBadges(profile, result, newPoints);
    const allBadges = [...new Set([...profile.badgesEarned, ...newBadges])];

    // Check for equipment unlocks
    const updatedEquipment = this.checkForEquipmentUnlocks(profile, result);

    // Update streak
    const now = new Date();
    const lastPlayed = new Date(profile.lastPlayedDate);
    const daysSinceLastPlay = Math.floor(
      (now.getTime() - lastPlayed.getTime()) / (1000 * 60 * 60 * 24)
    );

    let newStreak = profile.streakDays;
    if (daysSinceLastPlay === 1) {
      newStreak++; // Continue streak
    } else if (daysSinceLastPlay > 1) {
      newStreak = 1; // Reset streak
    }

    const updatedProfile: PlayerProfile = {
      ...profile,
      totalPoints: newPoints,
      currentLevel: newLevel,
      gameScores: updatedScores,
      badgesEarned: allBadges,
      streakDays: newStreak,
      lastPlayedDate: now.toISOString(),
      equipment: updatedEquipment,
    };

    await StorageService.saveProfile(updatedProfile);
    return updatedProfile;
  }

  /**
   * Check for new badges earned
   */
  private static checkForNewBadges(
    profile: PlayerProfile,
    result: GameResult,
    newPoints: number
  ): string[] {
    const newBadges: string[] = [];
    const allBadges = getAllBadges();

    for (const badge of allBadges) {
      // Skip if already earned
      if (profile.badgesEarned.includes(badge.id)) continue;

      // Check game-specific badges
      if (badge.gameType === result.gameType) {
        if (badge.id.includes('rookie') && result.correctAnswers > 0) {
          newBadges.push(badge.id);
        } else if (badge.id.includes('master') && isPerfect(result)) {
          newBadges.push(badge.id);
        } else if (result.pointsEarned >= badge.requiredPoints) {
          newBadges.push(badge.id);
        }
      }

      // Check overall badges
      if (badge.gameType === 'overall') {
        if (newPoints >= badge.requiredPoints) {
          newBadges.push(badge.id);
        }
      }

      // Check streak badges
      if (badge.gameType === 'streak') {
        if (badge.id.includes('3') && profile.streakDays >= 3) {
          newBadges.push(badge.id);
        } else if (badge.id.includes('7') && profile.streakDays >= 7) {
          newBadges.push(badge.id);
        }
      }
    }

    return newBadges;
  }

  /**
   * Check for equipment unlocks based on game completion
   */
  private static checkForEquipmentUnlocks(
    profile: PlayerProfile,
    result: GameResult
  ): typeof profile.equipment {
    let equipment = { ...profile.equipment };

    // Find equipment piece for this game type
    const equipmentPiece = getEquipmentByGameType(result.gameType);

    if (!equipmentPiece) {
      return equipment;
    }

    // Check if this is a flawless completion
    const isFlawless = this.isFlawlessCompletion(result);

    // Unlock regular equipment (always unlock on completion)
    if (result.correctAnswers > 0) {
      equipment = unlockEquipment(equipment, equipmentPiece.id, isFlawless);
    }

    // Check for overall completion badges
    if (equipment.unlockedEquipment.length === SUPERHERO_EQUIPMENT.length) {
      // All equipment unlocked
      if (!profile.badgesEarned.includes('full_superhero')) {
        result.badgesEarned.push('full_superhero');
      }
    }

    if (equipment.flawlessEquipment.length === SUPERHERO_EQUIPMENT.length) {
      // All equipment is flawless
      if (!profile.badgesEarned.includes('legendary_superhero')) {
        result.badgesEarned.push('legendary_superhero');
      }
    }

    return equipment;
  }

  /**
   * Determine if a game result is a flawless completion
   */
  private static isFlawlessCompletion(result: GameResult): boolean {
    // Perfect score - all answers correct
    if (!isPerfect(result)) {
      return false;
    }

    // Game-specific flawless criteria
    switch (result.gameType) {
      case 'balance_challenge':
        // No wobbles - this would need to be passed in the result
        return result.score >= 100;

      case 'eyes_challenge':
        // All hazards cleared
        return result.correctAnswers === result.totalQuestions;

      case 'face_detective':
        // Perfect score with no mistakes
        return isPerfect(result);

      case 'arms_challenge':
        // All 10 spoons caught (would need to check specific criteria)
        return result.correctAnswers >= 10;

      case 'speech_challenge':
        // Perfect completion
        return isPerfect(result);

      case 'time_challenge':
      case 'find_the_phone':
        // Called 911 in under 10 seconds
        return result.timeTaken < 10000;

      default:
        return isPerfect(result);
    }
  }

  /**
   * Get newly earned badges from a game result
   */
  static getNewBadgesFromResult(
    profile: PlayerProfile,
    result: GameResult
  ): string[] {
    const newPoints = profile.totalPoints + result.pointsEarned;
    return this.checkForNewBadges(profile, result, newPoints);
  }

  /**
   * Get newly unlocked equipment from a game result
   */
  static getNewEquipmentFromResult(
    profile: PlayerProfile,
    result: GameResult
  ): { equipmentId: string; isFlawless: boolean } | null {
    const equipmentPiece = getEquipmentByGameType(result.gameType);

    if (!equipmentPiece) {
      return null;
    }

    // Check if already unlocked
    const alreadyUnlocked = profile.equipment.unlockedEquipment.includes(equipmentPiece.id);

    // Check if this is flawless
    const isFlawless = this.isFlawlessCompletion(result);

    // If already unlocked but not flawless, and this is flawless, it's an upgrade
    if (alreadyUnlocked && !profile.equipment.flawlessEquipment.includes(equipmentPiece.id) && isFlawless) {
      return { equipmentId: equipmentPiece.id, isFlawless: true };
    }

    // If not unlocked yet
    if (!alreadyUnlocked) {
      return { equipmentId: equipmentPiece.id, isFlawless };
    }

    return null;
  }
}
