import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import { POINTS_PER_CORRECT_ANSWER } from '../utils/constants';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, CheckIcon, CloseIcon, SpeechIcon, UserIcon, PlayIcon } from '../components/Icons';
import { CloudTTSService } from '../services/CloudTTSService';
import { handleEquipmentUnlock, handleCertificateNavigation } from '../utils/equipment-unlock-helper';

interface SpeechScenario {
  phrase: string;
  normalVersion: string;
  slurredVersion: string;
  hasSlur: boolean;
  description: string;
}

const SPEECH_SCENARIOS: SpeechScenario[] = [
  {
    phrase: 'The sky is blue',
    normalVersion: 'The sky is blue',
    slurredVersion: 'The sky is blue',
    hasSlur: false,
    description: 'Clear pronunciation, no slurring',
  },
  {
    phrase: 'Call nine one one',
    normalVersion: 'Call nine one one',
    slurredVersion: 'Caw... nine... wun... wun',
    hasSlur: true,
    description: 'Words are slurred and unclear',
  },
  {
    phrase: 'I need help now',
    normalVersion: 'I need help now',
    slurredVersion: 'I... I need... hep... nowww',
    hasSlur: true,
    description: 'Difficult to understand words',
  },
  {
    phrase: 'Good morning sunshine',
    normalVersion: 'Good morning sunshine',
    slurredVersion: 'Good morning sunshine',
    hasSlur: false,
    description: 'Speaking clearly and normally',
  },
  {
    phrase: 'What time is it',
    normalVersion: 'What time is it',
    slurredVersion: 'Wha... what time... izzz it',
    hasSlur: true,
    description: 'Slurred speech - stroke symptom!',
  },
  {
    phrase: 'Can you help me',
    normalVersion: 'Can you help me',
    slurredVersion: 'Can you help me',
    hasSlur: false,
    description: 'Normal speech pattern',
  },
  {
    phrase: 'Something feels wrong',
    normalVersion: 'Something feels wrong',
    slurredVersion: 'Sumthing... feelz... wrong',
    hasSlur: true,
    description: 'Slurred words - call 911!',
  },
];

interface SpeechChallengeGameProps {
  route?: {
    params?: {
      returnToStory?: boolean;
      nextSceneIndex?: number;
    };
  };
}

export const SpeechChallengeGame: React.FC<SpeechChallengeGameProps> = ({ route }) => {
  const navigation = useNavigation();
  const { completeGame, profile } = usePlayer();
  const { returnToStory, nextSceneIndex } = route?.params || {};

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime] = useState(Date.now());
  const [hasPlayedAudio, setHasPlayedAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const soundWave = React.useRef(new Animated.Value(0)).current;
  const playButtonScale = React.useRef(new Animated.Value(1)).current;
  const speechReveal = React.useRef(new Animated.Value(0)).current;

  const currentScenario = SPEECH_SCENARIOS[currentQuestion];

  React.useEffect(() => {
    // Speak instructions on first question
    if (currentQuestion === 0) {
      CloudTTSService.speakInstruction(
        "Listen to Grandma speak! Can you tell if her speech is clear or slurred? Slurred speech is a stroke warning!"
      );
    }

    // Reset for new question
    setHasPlayedAudio(false);
    setIsPlaying(false);
    speechReveal.setValue(0);
  }, [currentQuestion]);

  const playAudio = async () => {
    setIsPlaying(true);
    setHasPlayedAudio(true);

    // Animate play button
    Animated.sequence([
      Animated.timing(playButtonScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(playButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate sound wave
    const soundWaveAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(soundWave, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(soundWave, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ])
    );
    soundWaveAnimation.start();

    // Actually speak the phrase (slurred if stroke sign, normal otherwise)
    const textToSpeak = currentScenario.hasSlur
      ? currentScenario.slurredVersion
      : currentScenario.normalVersion;

    // Use Grandma's voice for speech samples and wait for it to complete
    await CloudTTSService.speak(textToSpeak, 'grandma');

    // Stop animations immediately after audio completes
    soundWaveAnimation.stop();
    setIsPlaying(false);
    soundWave.setValue(0);

    // Reveal speech representation
    Animated.timing(speechReveal, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  const handleAnswer = async (userAnswer: boolean) => {
    if (!hasPlayedAudio || isFinishing) {
      // Must play audio first, and can't answer while finishing
      return;
    }

    const correct = userAnswer === currentScenario.hasSlur;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      setCorrectAnswers(correctAnswers + 1);
      setScore(score + POINTS_PER_CORRECT_ANSWER);
      await CloudTTSService.speakSuccess("Perfect! You heard that correctly!");
    } else {
      await CloudTTSService.speakEncouragement(
        currentScenario.hasSlur
          ? "Not quite! That speech was slurred - a stroke warning sign!"
          : "Try again! That speech was clear and normal."
      );
    }

    // Small pause to let user process feedback before moving to next question
    await new Promise(resolve => setTimeout(resolve, 800));

    setShowFeedback(false);

    if (currentQuestion < SPEECH_SCENARIOS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishGame(correct);
    }
  };

  const handleGoBack = () => {
    if (isFinishing) return; // Prevent going back during finish sequence

    CloudTTSService.stop();
    navigation.goBack();
  };

  const finishGame = async (wasLastAnswerCorrect: boolean) => {
    setIsFinishing(true); // Disable all interactions during finish sequence

    const timeTaken = Date.now() - startTime;

    // Calculate final correct count (add 1 if last answer was correct, since state hasn't updated yet)
    const finalCorrectCount = wasLastAnswerCorrect ? correctAnswers + 1 : correctAnswers;
    const finalScore = wasLastAnswerCorrect ? score + POINTS_PER_CORRECT_ANSWER : score;

    // Play completion audio and wait for it to finish
    await CloudTTSService.speakSuccess(
      `Wonderful! You got ${finalCorrectCount} out of ${SPEECH_SCENARIOS.length} correct! Remember, slurred speech means call 911 right away!`
    );

    const result = {
      gameType: 'speech_challenge' as const,
      score: finalScore,
      correctAnswers: finalCorrectCount,
      totalQuestions: SPEECH_SCENARIOS.length,
      pointsEarned: finalScore,
      timeTaken,
      badgesEarned: [],
    };

    // Complete game and check if all games are now finished (this always runs regardless of score)
    const allGamesComplete = await completeGame(result);

    // Handle story mode progression
    if (returnToStory && nextSceneIndex !== undefined) {
      setTimeout(() => {
        // @ts-expect-error - Navigation params are correctly typed at runtime
        navigation.navigate('RPGStory', {
          resumeFromScene: nextSceneIndex,
        });
      }, 500);
    } else if (profile) {
      // Check if certificate should be shown (all games complete for first time)
      const showedCertificate = handleCertificateNavigation(navigation as any, allGamesComplete);

      // If not showing certificate, check for equipment unlock
      if (!showedCertificate) {
        const unlocked = handleEquipmentUnlock(navigation as any, profile, result);
        if (!unlocked) {
          setTimeout(() => {
            navigation.goBack();
          }, 500);
        }
      }
    } else {
      setTimeout(() => {
        navigation.goBack();
      }, 500);
    }
  };

  const scaleAnim = soundWave.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  const progressPercentage = ((currentQuestion + 1) / SPEECH_SCENARIOS.length) * 100;

  return (
    <LinearGradient colors={Colors.gradients.aurora} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backButton, isFinishing && styles.backButtonDisabled]}
            onPress={handleGoBack}
            disabled={isFinishing}
            activeOpacity={isFinishing ? 1 : 0.7}
          >
            <ArrowLeftIcon
              size={24}
              color={isFinishing ? 'rgba(255,255,255,0.3)' : Colors.neutral.white}
            />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Speech Challenge</Text>
            <Text style={styles.headerSubtitle}>Listen for slurred speech</Text>
          </View>
        </View>

        {/* Progress and Score */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Question</Text>
            <Text style={styles.statValue}>
              {currentQuestion + 1}/{SPEECH_SCENARIOS.length}
            </Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Correct</Text>
            <Text style={styles.statValue}>{correctAnswers}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Score</Text>
            <Text style={styles.statValue}>{score}</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progressPercentage}%` }]} />
        </View>

        {/* Instructions */}
        <View style={styles.instructionCard}>
          <View style={styles.instructionHeader}>
            <SpeechIcon size={32} color={Colors.primary[600]} />
            <Text style={styles.instructionTitle}>Speech Test</Text>
          </View>
          <Text style={styles.instructionText}>
            Listen to Grandma speak. Is her speech clear or slurred?
          </Text>
        </View>

        {/* Audio Player */}
        <View style={styles.audioContainer}>
          <View style={styles.grandmaContainer}>
            <View style={styles.grandmaIcon}>
              <UserIcon size={60} color={Colors.neutral.white} />
            </View>
            <Text style={styles.phraseLabel}>Grandma is saying:</Text>
            <View style={styles.phraseBox}>
              <Text style={styles.phraseText}>"{currentScenario.phrase}"</Text>
            </View>
          </View>

          {!hasPlayedAudio || isPlaying ? (
            <>
              <Animated.View style={{ transform: [{ scale: playButtonScale }] }}>
                <TouchableOpacity
                  style={[styles.playButton, isPlaying && styles.playButtonActive]}
                  onPress={playAudio}
                  disabled={isPlaying}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={
                      isPlaying
                        ? [Colors.accent.yellow, Colors.accent.orange]
                        : [Colors.neutral.white, 'rgba(255,255,255,0.9)']
                    }
                    style={styles.playButtonGradient}
                  >
                    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                      {isPlaying ? (
                        <SpeechIcon size={42} color={Colors.primary[600]} />
                      ) : (
                        <PlayIcon size={42} color={Colors.primary[600]} />
                      )}
                    </Animated.View>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <Text style={styles.playButtonText}>
                {isPlaying ? 'PLAYING...' : 'TAP TO LISTEN'}
              </Text>

              {isPlaying && (
                <View style={styles.soundWaves}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Animated.View
                      key={i}
                      style={[
                        styles.soundBar,
                        {
                          transform: [
                            {
                              scaleY: soundWave.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.3, 1 + Math.random() * 0.5],
                              }),
                            },
                          ],
                        },
                      ]}
                    />
                  ))}
                </View>
              )}
            </>
          ) : null}
        </View>

        {/* Answer Buttons - Only show after playing */}
        {hasPlayedAudio && !isPlaying && (
          <View style={styles.buttonContainer}>
            <Text style={styles.questionText}>How was the speech?</Text>

            <TouchableOpacity
              style={[
                styles.answerButton,
                styles.slurredButton,
                isFinishing && styles.answerButtonDisabled,
              ]}
              onPress={() => handleAnswer(true)}
              disabled={isFinishing}
              activeOpacity={isFinishing ? 1 : 0.7}
            >
              <Text style={[styles.buttonText, isFinishing && styles.buttonTextDisabled]}>
                SLURRED/UNCLEAR
              </Text>
              <Text style={[styles.buttonSubtext, isFinishing && styles.buttonTextDisabled]}>
                Hard to understand
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.answerButton,
                styles.clearButton,
                isFinishing && styles.answerButtonDisabled,
              ]}
              onPress={() => handleAnswer(false)}
              disabled={isFinishing}
              activeOpacity={isFinishing ? 1 : 0.7}
            >
              <Text style={[styles.buttonText, isFinishing && styles.buttonTextDisabled]}>
                CLEAR/NORMAL
              </Text>
              <Text style={[styles.buttonSubtext, isFinishing && styles.buttonTextDisabled]}>
                Easy to understand
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!hasPlayedAudio && (
          <View style={styles.reminderCard}>
            <Text style={styles.reminderText}>Press the button to hear Grandma speak!</Text>
          </View>
        )}

        {/* Feedback Modal */}
        <Modal visible={showFeedback} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <LinearGradient
              colors={isCorrect ? ['#26DE81', '#20BF6B'] : ['#F44336', '#E53935']}
              style={styles.modalCard}
            >
              <View style={styles.modalIcon}>
                {isCorrect ? (
                  <CheckIcon size={48} color={Colors.neutral.white} />
                ) : (
                  <CloseIcon size={48} color={Colors.neutral.white} />
                )}
              </View>
              <Text style={styles.modalTitle}>
                {isCorrect ? 'Correct!' : 'Not quite!'}
              </Text>
              <Text style={styles.modalText}>{currentScenario.description}</Text>
              <View style={styles.modalTipBox}>
                <Text style={styles.modalTip}>
                  {currentScenario.hasSlur
                    ? 'Slurred speech = Call 911 immediately!'
                    : 'Clear speech is a good sign'}
                </Text>
              </View>
            </LinearGradient>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  backButtonDisabled: {
    backgroundColor: 'rgba(0,0,0,0.1)',
    opacity: 0.5,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.accent.yellow,
    borderRadius: BorderRadius.full,
  },
  instructionCard: {
    backgroundColor: Colors.neutral.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  instructionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[800],
  },
  instructionText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[700],
    textAlign: 'center',
  },
  audioContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.lg,
    flex: 1,
  },
  grandmaContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  grandmaIcon: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.base,
    ...Shadows.lg,
  },
  phraseLabel: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral.white,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  phraseBox: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  phraseText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.neutral.white,
    fontWeight: Typography.fontWeight.black,
    textAlign: 'center',
  },
  playButton: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  playButtonActive: {
    ...Shadows['2xl'],
  },
  playButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginTop: Spacing.base,
    letterSpacing: 1,
  },
  soundWaves: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  soundBar: {
    width: 8,
    height: 40,
    backgroundColor: Colors.accent.yellow,
    borderRadius: BorderRadius.sm,
  },
  buttonContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    marginTop: 'auto',
  },
  questionText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.base,
  },
  answerButton: {
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    ...Shadows.md,
    alignItems: 'center',
  },
  answerButtonDisabled: {
    opacity: 0.5,
    backgroundColor: 'rgba(150,150,150,0.5)',
  },
  slurredButton: {
    backgroundColor: Colors.error,
  },
  clearButton: {
    backgroundColor: Colors.success,
  },
  buttonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
  buttonTextDisabled: {
    color: 'rgba(255,255,255,0.5)',
  },
  buttonSubtext: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: 2,
  },
  reminderCard: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  reminderText: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral.white,
    fontWeight: Typography.fontWeight.bold,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    borderRadius: BorderRadius['2xl'],
    padding: Spacing['2xl'],
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
    ...Shadows.xl,
  },
  modalIcon: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  modalText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.base,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  modalTipBox: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: BorderRadius.md,
  },
  modalTip: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
});
