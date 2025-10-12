/**
 * Text-to-Speech Configuration
 *
 * For PROFESSIONAL voice quality (like react-speech-highlight-demo):
 * Add your OpenAI API key here!
 *
 * Get one at: https://platform.openai.com/api-keys
 * Pricing: ~$0.015 per 1,000 characters (~7 cents for entire Story Mode)
 *
 * WITHOUT API KEY: Uses device TTS (sounds robotic)
 * WITH API KEY: Uses OpenAI voices (sounds like professional voice actors!)
 */

export const TTS_CONFIG = {
  // 🔑 ADD YOUR OPENAI API KEY HERE FOR PROFESSIONAL VOICES
  // Example: OPENAI_API_KEY: 'sk-proj-abc123...'
  OPENAI_API_KEY: '', // Add your OpenAI API key here

  // Automatically uses cloud TTS when API key is set
  USE_CLOUD_TTS: true,

  // Caches generated audio to save API costs
  ENABLE_CACHE: true,
};

/**
 * QUICK SETUP (2 minutes):
 *
 * 1. Go to https://platform.openai.com/api-keys
 * 2. Create account / Sign in
 * 3. Click "Create new secret key"
 * 4. Copy the key (starts with sk-proj-...)
 * 5. Paste it above: OPENAI_API_KEY: 'sk-proj-your-key-here'
 * 6. Restart the app
 * 7. Voices will sound AMAZING! 🎉
 *
 * Voice mapping:
 * - Grandma → "nova" (warm, friendly female)
 * - Sam → "echo" (youthful, energetic)
 * - Narrator → "alloy" (clear, professional)
 */
