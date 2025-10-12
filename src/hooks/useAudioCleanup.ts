/**
 * Hook to automatically stop audio when navigating away from a screen
 * This prevents audio from multiple screens playing simultaneously
 */
import React, { useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { CloudTTSService } from '../services/CloudTTSService';
import { AudioNarrationService } from '../services/AudioNarrationService';

/**
 * Stops all audio when the screen is unmounted or loses focus
 */
export const useAudioCleanup = () => {
  // Stop audio when component unmounts
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  // Stop audio when screen loses focus (navigating away)
  useFocusEffect(
    useCallback(() => {
      // Screen gained focus - no action needed
      return () => {
        // Screen lost focus - stop audio
        stopAllAudio();
      };
    }, [])
  );
};

/**
 * Stops all audio from all services
 */
const stopAllAudio = async () => {
  try {
    await Promise.all([
      CloudTTSService.stop(),
      AudioNarrationService.stop(),
    ]);
  } catch (error) {
    console.error('Error stopping audio:', error);
  }
};
