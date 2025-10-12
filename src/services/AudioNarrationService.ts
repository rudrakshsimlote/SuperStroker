import * as Speech from 'expo-speech';

export class AudioNarrationService {
  private static isPlaying = false;

  /**
   * Speaks text aloud with kid-friendly settings
   */
  static async speak(text: string, options?: Speech.SpeechOptions): Promise<void> {
    try {
      // Stop any currently playing speech
      await this.stop();

      this.isPlaying = true;

      await Speech.speak(text, {
        language: 'en-US',
        pitch: 1.1, // Slightly higher pitch for kids
        rate: 0.85, // Slower for comprehension
        ...options,
        onDone: () => {
          this.isPlaying = false;
        },
        onStopped: () => {
          this.isPlaying = false;
        },
        onError: () => {
          this.isPlaying = false;
        },
      });
    } catch (error) {
      console.error('AudioNarrationService error:', error);
      this.isPlaying = false;
    }
  }

  /**
   * Stops any currently playing speech
   */
  static async stop(): Promise<void> {
    try {
      await Speech.stop();
      this.isPlaying = false;
    } catch (error) {
      console.error('AudioNarrationService stop error:', error);
    }
  }

  /**
   * Checks if speech is currently playing
   */
  static isSpeaking(): boolean {
    return this.isPlaying;
  }

  /**
   * Speaks instruction with a cheerful tone
   */
  static async speakInstruction(text: string): Promise<void> {
    await this.speak(`Let's play! ${text}`, { pitch: 1.2, rate: 0.9 });
  }

  /**
   * Speaks positive feedback
   */
  static async speakSuccess(text: string = 'Great job!'): Promise<void> {
    await this.speak(text, { pitch: 1.3, rate: 1.0 });
  }

  /**
   * Speaks encouraging feedback for incorrect answers
   */
  static async speakEncouragement(text: string = "Nice try! Let's keep going!"): Promise<void> {
    await this.speak(text, { pitch: 1.1, rate: 0.9 });
  }
}
