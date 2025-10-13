import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Centralized Haptic Feedback Service
 * Provides consistent haptic feedback throughout the app
 * Automatically handles platform differences and availability
 */
export class HapticService {
  private static isEnabled = true;
  private static isAvailable = true;

  /**
   * Initialize the haptic service
   */
  static async initialize(): Promise<void> {
    try {
      // Test if haptics are available on this device
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      this.isAvailable = true;
      console.log('✅ Haptic feedback initialized');
    } catch (error) {
      this.isAvailable = false;
      console.log('⚠️ Haptic feedback not available on this device');
    }
  }

  /**
   * Enable or disable haptic feedback
   */
  static setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Check if haptics are available and enabled
   */
  private static shouldProvideHaptic(): boolean {
    return this.isEnabled && this.isAvailable && Platform.OS === 'ios';
  }

  /**
   * GAME INTERACTIONS
   */

  /**
   * Light tap for UI interactions (buttons, selections)
   */
  static lightTap(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail if haptics aren't available
    }
  }

  /**
   * Medium tap for important actions (game starts, level ups)
   */
  static mediumTap(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      // Silently fail if haptics aren't available
    }
  }

  /**
   * Heavy tap for major events (achievements, game completion)
   */
  static heavyTap(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (error) {
      // Silently fail if haptics aren't available
    }
  }

  /**
   * NOTIFICATION FEEDBACK
   */

  /**
   * Success feedback for correct answers, achievements
   */
  static success(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      // Fallback to medium tap
      this.mediumTap();
    }
  }

  /**
   * Warning feedback for mistakes, wrong answers
   */
  static warning(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (error) {
      // Fallback to light tap
      this.lightTap();
    }
  }

  /**
   * Error feedback for failures, game over
   */
  static error(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      // Fallback to heavy tap
      this.heavyTap();
    }
  }

  /**
   * GAME-SPECIFIC FEEDBACK
   */

  /**
   * Balance game - when player tilts device
   */
  static balanceTilt(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Balance game - when player loses balance
   */
  static balanceLoss(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (error) {
      this.mediumTap();
    }
  }

  /**
   * Arms game - when player shakes device
   */
  static armShake(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Eyes game - when player taps on correct item
   */
  static eyeSelection(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Face game - when player identifies correct face
   */
  static faceCorrect(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      this.mediumTap();
    }
  }

  /**
   * Speech game - when player speaks
   */
  static speechRecognition(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Time game - when player finds phone
   */
  static phoneFound(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      this.mediumTap();
    }
  }

  /**
   * NAVIGATION FEEDBACK
   */

  /**
   * Tab navigation
   */
  static tabSwitch(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Screen transition
   */
  static screenTransition(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Button press
   */
  static buttonPress(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * ACHIEVEMENT FEEDBACK
   */

  /**
   * Achievement unlocked
   */
  static achievementUnlocked(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      // Double tap for achievement
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }, 100);
    } catch (error) {
      this.mediumTap();
    }
  }

  /**
   * Equipment unlocked
   */
  static equipmentUnlocked(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      this.mediumTap();
    }
  }

  /**
   * Level up
   */
  static levelUp(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      // Triple tap for level up
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }, 50);
      }, 100);
    } catch (error) {
      this.heavyTap();
    }
  }

  /**
   * STORY MODE FEEDBACK
   */

  /**
   * Story progression
   */
  static storyProgress(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Character dialogue
   */
  static characterSpeak(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * SPECIAL EFFECTS
   */

  /**
   * Celebration sequence for major achievements
   */
  static celebration(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      // Celebration pattern: light -> medium -> heavy -> success
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          setTimeout(() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }, 100);
        }, 100);
      }, 100);
    } catch (error) {
      this.heavyTap();
    }
  }

  /**
   * Countdown sequence (3, 2, 1)
   */
  static countdown(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      // Light taps for countdown
      [300, 200, 100].forEach((delay, index) => {
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }, delay);
      });
    } catch (error) {
      this.lightTap();
    }
  }

  /**
   * Game start
   */
  static gameStart(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      // Medium tap for game start
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      this.mediumTap();
    }
  }

  /**
   * Game complete
   */
  static gameComplete(): void {
    if (!this.shouldProvideHaptic()) return;
    try {
      // Success notification for game completion
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      this.success();
    }
  }
}
