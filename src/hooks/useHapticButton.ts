import { useCallback } from 'react';
import { HapticService } from '../services/HapticService';

/**
 * Custom hook for adding haptic feedback to buttons
 * Provides consistent haptic feedback patterns throughout the app
 */
export const useHapticButton = () => {
  /**
   * Light tap for regular button presses
   */
  const lightPress = useCallback(() => {
    HapticService.lightTap();
  }, []);

  /**
   * Medium tap for important actions
   */
  const mediumPress = useCallback(() => {
    HapticService.mediumTap();
  }, []);

  /**
   * Heavy tap for major actions
   */
  const heavyPress = useCallback(() => {
    HapticService.heavyTap();
  }, []);

  /**
   * Success feedback for positive actions
   */
  const successPress = useCallback(() => {
    HapticService.success();
  }, []);

  /**
   * Warning feedback for caution actions
   */
  const warningPress = useCallback(() => {
    HapticService.warning();
  }, []);

  /**
   * Error feedback for destructive actions
   */
  const errorPress = useCallback(() => {
    HapticService.error();
  }, []);

  /**
   * Generic button press with optional haptic type
   */
  const buttonPress = useCallback((type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light') => {
    switch (type) {
      case 'light':
        lightPress();
        break;
      case 'medium':
        mediumPress();
        break;
      case 'heavy':
        heavyPress();
        break;
      case 'success':
        successPress();
        break;
      case 'warning':
        warningPress();
        break;
      case 'error':
        errorPress();
        break;
    }
  }, [lightPress, mediumPress, heavyPress, successPress, warningPress, errorPress]);

  return {
    lightPress,
    mediumPress,
    heavyPress,
    successPress,
    warningPress,
    errorPress,
    buttonPress,
  };
};
