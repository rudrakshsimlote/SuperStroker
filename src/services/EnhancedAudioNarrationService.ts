import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

/**
 * Enhanced Audio Narration Service with realistic, personable voices
 * Uses platform-specific high-quality voices for natural speech
 */
export class EnhancedAudioNarrationService {
  private static isPlaying = false;
  private static currentVoice: Speech.Voice | null = null;
  private static availableVoices: Speech.Voice[] = [];

  /**
   * Initialize the service and load available voices
   */
  static async initialize(): Promise<void> {
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      this.availableVoices = voices;

      // Select the best voice for narration
      this.currentVoice = this.selectBestVoice(voices);

      console.log('Enhanced Audio Service initialized with voice:', this.currentVoice?.name);
    } catch (error) {
      console.error('Failed to initialize audio service:', error);
    }
  }

  /**
   * Select the most natural-sounding voice available
   * Prioritizes premium, neural, or enhanced voices
   */
  private static selectBestVoice(voices: Speech.Voice[]): Speech.Voice | null {
    if (voices.length === 0) return null;

    console.log('Available voices:', voices.map(v => ({ name: v.name, id: v.identifier, quality: v.quality })));

    // For iOS, prefer high-quality voices similar to OpenAI
    if (Platform.OS === 'ios') {
      // Try premium iOS voices (prioritize quality over specific names)
      const karen = voices.find(v => v.identifier.toLowerCase().includes('karen'));
      if (karen) {
        console.log('Selected iOS voice: Karen');
        return karen;
      }

      const zoe = voices.find(v => v.identifier.toLowerCase().includes('zoe'));
      if (zoe) {
        console.log('Selected iOS voice: Zoe');
        return zoe;
      }

      const ava = voices.find(v => v.identifier.toLowerCase().includes('ava'));
      if (ava) {
        console.log('Selected iOS voice: Ava');
        return ava;
      }
    }

    // For Android, prefer Google's WaveNet or Neural voices (most natural)
    if (Platform.OS === 'android') {
      // Look for WaveNet voices (highest quality)
      const wavenet = voices.find(v =>
        v.language.startsWith('en') &&
        v.identifier.toLowerCase().includes('wavenet')
      );
      if (wavenet) {
        console.log('Selected Android voice: WaveNet');
        return wavenet;
      }

      // Look for Neural voices
      const neural = voices.find(v =>
        v.language.startsWith('en') &&
        (v.identifier.toLowerCase().includes('neural') ||
         v.identifier.toLowerCase().includes('journey'))
      );
      if (neural) {
        console.log('Selected Android voice: Neural');
        return neural;
      }

      // Look for enhanced voices
      const enhanced = voices.find(v =>
        v.language.startsWith('en') &&
        (v.identifier.toLowerCase().includes('enhanced') ||
         v.identifier.toLowerCase().includes('premium'))
      );
      if (enhanced) return enhanced;
    }

    // Last resort: first English voice
    const englishVoice = voices.find(v => v.language.startsWith('en'));
    console.log('Selected fallback voice:', englishVoice?.name);
    return englishVoice || voices[0];
  }

  /**
   * Speaks text with natural, personable voice
   * Adds natural pauses and improved pacing
   */
  static async speak(text: string, options?: Speech.SpeechOptions): Promise<void> {
    try {
      await this.stop();

      this.isPlaying = true;

      // Add natural pauses by enhancing punctuation
      let enhancedText = text
        .replace(/\.\s/g, '... ')  // Longer pause after periods
        .replace(/!\s/g, '! ')      // Natural pause after exclamations
        .replace(/\?\s/g, '? ')     // Natural pause after questions
        .replace(/,\s/g, ', ');     // Brief pause after commas

      const speechOptions: Speech.SpeechOptions = {
        language: this.currentVoice?.language || 'en-US',
        voice: this.currentVoice?.identifier,
        pitch: 1.0, // Normal pitch sounds more natural
        rate: 0.75, // Slower for better comprehension and naturalness
        ...options,
        onDone: () => {
          this.isPlaying = false;
          options?.onDone?.();
        },
        onStopped: () => {
          this.isPlaying = false;
          options?.onStopped?.();
        },
        onError: (error) => {
          this.isPlaying = false;
          console.error('Speech error:', error);
          options?.onError?.(error);
        },
      };

      await Speech.speak(enhancedText, speechOptions);
    } catch (error) {
      console.error('EnhancedAudioNarrationService error:', error);
      this.isPlaying = false;
    }
  }

  /**
   * Speaks instruction with enthusiastic, engaging tone
   */
  static async speakInstruction(text: string): Promise<void> {
    await this.speak(text, {
      pitch: 1.05,
      rate: 0.7  // Slower for instructions
    });
  }

  /**
   * Speaks positive feedback with warm, encouraging tone
   */
  static async speakSuccess(text: string = 'Great job!'): Promise<void> {
    // Add enthusiasm markers
    const enthusiasticText = text.includes('!') ? text : `${text}!`;
    await this.speak(enthusiasticText, {
      pitch: 1.1,
      rate: 0.8  // Moderate pace for excitement
    });
  }

  /**
   * Speaks encouraging feedback with gentle, supportive tone
   */
  static async speakEncouragement(text: string = "Nice try! Let's keep going!"): Promise<void> {
    await this.speak(text, {
      pitch: 1.05,
      rate: 0.75  // Gentle, supportive pace
    });
  }

  /**
   * Speaks character dialogue with personality
   */
  static async speakCharacter(character: 'grandma' | 'sam' | 'narrator', text: string): Promise<void> {
    let voiceSettings: Speech.SpeechOptions = {};

    switch (character) {
      case 'grandma':
        voiceSettings = {
          pitch: 1.15,  // Slightly higher for warmth
          rate: 0.7     // Slower, gentle pace
        };
        break;
      case 'sam':
        voiceSettings = {
          pitch: 1.2,   // Youthful pitch
          rate: 0.8     // Energetic but clear
        };
        break;
      case 'narrator':
        voiceSettings = {
          pitch: 1.0,   // Natural narrator voice
          rate: 0.75    // Clear storytelling pace
        };
        break;
    }

    await this.speak(text, voiceSettings);
  }

  /**
   * Stops any currently playing speech
   */
  static async stop(): Promise<void> {
    try {
      await Speech.stop();
      this.isPlaying = false;
    } catch (error) {
      console.error('EnhancedAudioNarrationService stop error:', error);
    }
  }

  /**
   * Checks if speech is currently playing
   */
  static isSpeaking(): boolean {
    return this.isPlaying;
  }

  /**
   * Get list of available voices for user selection
   */
  static getAvailableVoices(): Speech.Voice[] {
    return this.availableVoices;
  }

  /**
   * Set a specific voice
   */
  static setVoice(voice: Speech.Voice): void {
    this.currentVoice = voice;
  }
}
