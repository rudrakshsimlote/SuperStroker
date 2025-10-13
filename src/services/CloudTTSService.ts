import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Cloud-based Text-to-Speech Service
 * Uses OpenAI TTS API for professional, natural voices
 * Falls back to optimized device TTS when API key not configured
 */
export class CloudTTSService {
  private static sound: AudioPlayer | null = null;
  private static isPlaying = false;
  private static currentVoice: Speech.Voice | null = null;
  private static availableVoices: Speech.Voice[] = [];

  // OpenAI TTS API configuration
  private static apiKey: string | null = null;
  private static apiUrl = 'https://api.openai.com/v1/audio/speech';
  private static useCloudTTS = false;

  /**
   * Initialize the service
   */
  static async initialize(openaiApiKey?: string): Promise<void> {
    try {
      // Set API key if provided
      if (openaiApiKey) {
        this.apiKey = openaiApiKey;
        this.useCloudTTS = true;
        console.log('✅ OpenAI TTS enabled - Will use professional voices');
      } else {
        console.log('⚠️ No API key - Using device TTS fallback');
      }

      // Initialize audio mode
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
        shouldPlayInBackground: false,
        interruptionModeAndroid: 'duckOthers',
      });

      // Load device voices for fallback
      const voices = await Speech.getAvailableVoicesAsync();
      this.availableVoices = voices;
      this.currentVoice = this.selectBestVoice(voices);

      console.log('CloudTTSService initialized');
    } catch (error) {
      console.error('Failed to initialize CloudTTSService:', error);
    }
  }

  /**
   * Select the most natural-sounding voice
   */
  private static selectBestVoice(voices: Speech.Voice[]): Speech.Voice | null {
    if (!voices || voices.length === 0) return null;

    console.log(`Found ${voices.length} voices`);

    // iOS: Prefer voices similar to OpenAI's quality
    if (Platform.OS === 'ios') {
      // Look for high-quality iOS voices (premium, neural, enhanced)
      const premium = voices.find(v =>
        v.identifier.toLowerCase().match(/karen|zoe|nicky|tessa|ava/)
      );
      if (premium) {
        console.log('Selected premium iOS voice');
        return premium;
      }
    }

    // Android: Prefer Google's enhanced voices
    if (Platform.OS === 'android') {
      const enhanced = voices.find(v =>
        v.language.startsWith('en') &&
        v.name.toLowerCase().match(/enhanced|premium|quality/)
      );
      if (enhanced) {
        console.log('Selected enhanced voice (Android)');
        return enhanced;
      }
    }

    // Fallback: first English voice
    const englishVoice = voices.find(v => v.language.startsWith('en'));
    return englishVoice || voices[0];
  }

  /**
   * Generate cache key for audio
   */
  private static getCacheKey(text: string, voice: string): string {
    const str = `${text.substring(0, 50)}-${voice}`;
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return `tts_${Math.abs(hash)}`;
  }

  /**
   * Generate audio from OpenAI TTS with retry logic
   */
  private static async generateOpenAIAudio(
    text: string,
    voice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer'
  ): Promise<string | null> {
    if (!this.apiKey) return null;

    try {
      const cacheKey = this.getCacheKey(text, voice);

      // Check cache
      const cached = await AsyncStorage.getItem(cacheKey);
      if (cached) {
        console.log('Using cached audio');
        return cached;
      }

      console.log('Generating audio from OpenAI...');

      // Retry logic for transient errors (like 500 server errors)
      const maxRetries = 2;
      let lastError: any = null;

      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          // Add delay for retries (exponential backoff)
          if (attempt > 0) {
            const delayMs = Math.min(1000 * Math.pow(2, attempt - 1), 3000);
            console.log(`Retrying OpenAI request (attempt ${attempt + 1}/${maxRetries + 1}) after ${delayMs}ms...`);
            await new Promise(resolve => setTimeout(resolve, delayMs));
          }

          // Call OpenAI TTS API
          const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'tts-1',
              input: text,
              voice: voice,
              speed: 1.0,
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error(`OpenAI API error (attempt ${attempt + 1}):`, response.status, errorText);

            // Don't retry on auth errors (401, 403) or bad requests (400)
            if (response.status === 401 || response.status === 403 || response.status === 400) {
              console.error('Non-retryable error - falling back to device TTS');
              return null;
            }

            // Retry on 500 (server errors) and 429 (rate limits)
            if (response.status === 500 || response.status === 429) {
              lastError = { status: response.status, text: errorText };
              continue; // Retry
            }

            return null;
          }

          // Success! Convert to base64
          const arrayBuffer = await response.arrayBuffer();
          const base64 = btoa(
            new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
          );
          const audioUri = `data:audio/mp3;base64,${base64}`;

          // Cache it
          await AsyncStorage.setItem(cacheKey, audioUri);
          console.log('✅ Audio generated and cached');

          return audioUri;
        } catch (fetchError) {
          console.error(`Fetch error (attempt ${attempt + 1}):`, fetchError);
          lastError = fetchError;
          // Continue to retry
        }
      }

      // All retries failed
      console.error('OpenAI TTS failed after all retries. Using device TTS fallback.');
      return null;
    } catch (error) {
      console.error('OpenAI TTS error:', error);
      return null;
    }
  }

  /**
   * Speak text with natural voice (Cloud or Device)
   */
  static async speak(
    text: string,
    character: 'grandma' | 'sam' | 'narrator' = 'narrator'
  ): Promise<void> {
    try {
      await this.stop();
      this.isPlaying = true;

      // Map characters to OpenAI voices
      const voiceMap = {
        grandma: 'nova' as const,    // Warm, friendly female
        sam: 'echo' as const,         // Youthful, energetic
        narrator: 'alloy' as const,   // Clear, neutral
      };

      // Try cloud TTS first if available
      if (this.useCloudTTS && this.apiKey) {
        const audioUri = await this.generateOpenAIAudio(text, voiceMap[character]);

        if (audioUri) {
          try {
            // Create and play the audio file
            this.sound = createAudioPlayer({ uri: audioUri });
            this.sound.play();

            // Wait for audio to finish playing
            return new Promise<void>((resolve) => {
              const listener = () => {
                if (this.sound && this.sound.currentStatus.didJustFinish) {
                  this.isPlaying = false;
                  this.sound.removeListener('playbackStatusUpdate', listener);
                  resolve();
                }
              };
              if (this.sound) {
                this.sound.addListener('playbackStatusUpdate', listener);
              }
            });
          } catch (audioError) {
            console.error('Audio playback error:', audioError);
            // Fall through to device TTS
          }
        }
      }

      // Fallback to device TTS
      console.log('Using device TTS');
      await this.speakWithDeviceTTS(text, character);
    } catch (error) {
      console.error('Speech error:', error);
      this.isPlaying = false;
      // Final fallback
      await this.speakWithDeviceTTS(text, character);
    }
  }

  /**
   * Device TTS fallback
   */
  private static async speakWithDeviceTTS(
    text: string,
    character: 'grandma' | 'sam' | 'narrator'
  ): Promise<void> {
    const enhancedText = text
      .replace(/\.\s/g, '... ')
      .replace(/!\s/g, '! ')
      .replace(/\?\s/g, '? ');

    return new Promise<void>((resolve) => {
      const voiceSettings: Speech.SpeechOptions = {
        language: this.currentVoice?.language || 'en-US',
        voice: this.currentVoice?.identifier,
        onDone: () => {
          this.isPlaying = false;
          resolve();
        },
        onStopped: () => {
          this.isPlaying = false;
          resolve();
        },
        onError: () => {
          this.isPlaying = false;
          resolve();
        },
      };

      switch (character) {
        case 'grandma':
          voiceSettings.pitch = 1.1;
          voiceSettings.rate = 0.65;
          break;
        case 'sam':
          voiceSettings.pitch = 1.15;
          voiceSettings.rate = 0.75;
          break;
        case 'narrator':
          voiceSettings.pitch = 1.0;
          voiceSettings.rate = 0.7;
          break;
      }

      Speech.speak(enhancedText, voiceSettings);
    });
  }

  /**
   * Stop any playing audio
   */
  static async stop(): Promise<void> {
    try {
      // Stop cloud TTS audio
      if (this.sound) {
        try {
          this.sound.pause();
          this.sound.remove();
        } catch (soundError) {
          // Sound might already be removed, ignore
        } finally {
          this.sound = null;
        }
      }

      // Stop device TTS
      try {
        await Speech.stop();
      } catch (speechError) {
        // Speech might not be active, ignore
      }

      this.isPlaying = false;

      // Small delay to ensure audio system fully stops
      // This prevents audio overlap when rapidly calling speak()
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error('Stop error:', error);
      this.sound = null;
      this.isPlaying = false;
    }
  }

  /**
   * Check if audio is playing
   */
  static isSpeaking(): boolean {
    return this.isPlaying;
  }

  /**
   * Convenience methods for common scenarios
   */
  static async speakInstruction(text: string): Promise<void> {
    await this.speak(text, 'narrator');
  }

  static async speakSuccess(text: string = 'Great job!'): Promise<void> {
    await this.speak(text, 'sam');
  }

  static async speakEncouragement(text: string = "Nice try! Let's keep going!"): Promise<void> {
    await this.speak(text, 'narrator');
  }

  static async speakCharacter(
    character: 'grandma' | 'sam' | 'narrator',
    text: string
  ): Promise<void> {
    await this.speak(text, character);
  }
}
