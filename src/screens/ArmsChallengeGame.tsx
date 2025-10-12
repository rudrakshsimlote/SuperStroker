import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, PanResponder } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Accelerometer } from 'expo-sensors';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import { POINTS_PER_CORRECT_ANSWER, AVATARS } from '../utils/constants';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, CheckIcon, CloseIcon, ArmIcon, UserIcon } from '../components/Icons';
import { ModelViewer } from '../components/ModelViewer';
import { handleEquipmentUnlock, handleCertificateNavigation } from '../utils/equipment-unlock-helper';

interface ArmScenario {
  instruction: string;
  hasWeakness: boolean;
  description: string;
  needsShake: boolean;
}

const ARM_SCENARIOS: ArmScenario[] = [
  {
    instruction: 'Hold Grandma\'s arm up',
    hasWeakness: true,
    description: 'The arm slowly drifts down - stroke sign!',
    needsShake: false,
  },
  {
    instruction: 'Test arm strength by shaking',
    hasWeakness: false,
    description: 'Both arms stay up strong!',
    needsShake: true,
  },
  {
    instruction: 'Try to lift the arm',
    hasWeakness: true,
    description: 'Arm feels weak and drops',
    needsShake: false,
  },
  {
    instruction: 'Shake to test both arms',
    hasWeakness: false,
    description: 'Equal strength in both arms!',
    needsShake: true,
  },
  {
    instruction: 'Hold both arms out',
    hasWeakness: true,
    description: 'One arm drifts downward',
    needsShake: false,
  },
];

export const ArmsChallengeGame: React.FC = () => {
  const navigation = useNavigation();
  const { completeGame, profile } = usePlayer();

  const playerAvatar = AVATARS.find((a) => a.id === profile?.avatarId) || AVATARS[0];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime] = useState(Date.now());
  const [isInteracting, setIsInteracting] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [hasCompletedTest, setHasCompletedTest] = useState(false);

  const armPosition = useRef(new Animated.Value(0)).current;
  const armOpacity = useRef(new Animated.Value(1)).current;
  const armScale = useRef(new Animated.Value(1)).current;
  const shakePulse = useRef(new Animated.Value(1)).current;
  const subscriptionRef = useRef<any>(null);
  const lastShake = useRef(Date.now());

  const currentScenario = ARM_SCENARIOS[currentQuestion];

  useEffect(() => {
    // Set up accelerometer for shake detection
    Accelerometer.setUpdateInterval(100);

    subscriptionRef.current = Accelerometer.addListener((data) => {
      // Detect shake (rapid acceleration)
      const totalAcceleration = Math.abs(data.x) + Math.abs(data.y) + Math.abs(data.z);

      if (totalAcceleration > 2.5) {
        const now = Date.now();
        if (now - lastShake.current > 500) {
          lastShake.current = now;
          setShakeCount((prev) => prev + 1);

          // Animate shake feedback
          Animated.sequence([
            Animated.timing(shakePulse, {
              toValue: 1.2,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(shakePulse, {
              toValue: 1,
              duration: 100,
              useNativeDriver: true,
            }),
          ]).start();
        }
      }
    });

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    // Check if test is complete
    if (currentScenario.needsShake && shakeCount >= 3) {
      setHasCompletedTest(true);
      animateResult();
    } else if (!currentScenario.needsShake && isInteracting) {
      // For non-shake scenarios, complete after interaction
      setTimeout(() => {
        setHasCompletedTest(true);
        animateResult();
      }, 2000);
    }
  }, [shakeCount, isInteracting, currentScenario]);

  useEffect(() => {
    // Reset for new question
    armPosition.setValue(0);
    armOpacity.setValue(1);
    armScale.setValue(1);
    setShakeCount(0);
    setIsInteracting(false);
    setHasCompletedTest(false);
  }, [currentQuestion]);

  const animateResult = () => {
    if (currentScenario.hasWeakness) {
      // Animate arm dropping if weakness
      Animated.sequence([
        Animated.delay(500),
        Animated.parallel([
          Animated.timing(armPosition, {
            toValue: 150,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(armOpacity, {
            toValue: 0.5,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    } else {
      // Celebrate strong arms
      Animated.sequence([
        Animated.timing(armScale, {
          toValue: 1.1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(armScale, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsInteracting(true);
      },
      onPanResponderMove: (evt, gestureState) => {
        // Allow dragging the arm up
        if (gestureState.dy < 0) {
          armPosition.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: () => {
        // Arm returns to position or drops if weakness
        if (!currentScenario.hasWeakness) {
          Animated.spring(armPosition, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const handleAnswer = (userAnswer: boolean) => {
    const correct = userAnswer === currentScenario.hasWeakness;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      setCorrectAnswers(correctAnswers + 1);
      setScore(score + POINTS_PER_CORRECT_ANSWER);
    }

    setTimeout(() => {
      setShowFeedback(false);
      if (currentQuestion < ARM_SCENARIOS.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        finishGame();
      }
    }, 2500);
  };

  const handleGoBack = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
    }
    navigation.goBack();
  };

  const finishGame = async () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
    }

    const timeTaken = Date.now() - startTime;

    const result = {
      gameType: 'arms_challenge' as const,
      score,
      correctAnswers,
      totalQuestions: ARM_SCENARIOS.length,
      pointsEarned: score,
      timeTaken,
      badgesEarned: [],
    };

    // Complete game and check if all games are now finished
    const allGamesComplete = await completeGame(result);

    if (profile) {
      // Check if certificate should be shown (all games complete for first time)
      const showedCertificate = handleCertificateNavigation(navigation as any, allGamesComplete);

      // If not showing certificate, check for equipment unlock
      if (!showedCertificate) {
        const unlocked = handleEquipmentUnlock(navigation as any, profile, result);
        if (!unlocked) {
          setTimeout(() => {
            navigation.goBack();
          }, 2000);
        }
      }
    } else {
      setTimeout(() => {
        navigation.goBack();
      }, 2000);
    }
  };

  const progressPercentage = ((currentQuestion + 1) / ARM_SCENARIOS.length) * 100;

  return (
    <LinearGradient colors={Colors.gradients.sunset} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Arm Strength Test</Text>
            <Text style={styles.headerSubtitle}>Check for arm weakness</Text>
          </View>
        </View>

        {/* Progress and Score */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Question</Text>
            <Text style={styles.statValue}>
              {currentQuestion + 1}/{ARM_SCENARIOS.length}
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
            <ArmIcon size={32} color={Colors.primary[600]} />
            <Text style={styles.instructionTitle}>Arm Strength Test</Text>
          </View>
          <Text style={styles.instructionText}>{currentScenario.instruction}</Text>
          {currentScenario.needsShake && (
            <View style={styles.shakeCounterBox}>
              <Text style={styles.shakeCounter}>Shakes: {shakeCount}/3</Text>
            </View>
          )}
        </View>

        {/* Arm Display */}
        <View style={styles.armContainer}>
          <View style={styles.grandmaFace}>
            {playerAvatar.imageUrl ? (
              <View style={styles.modelContainer}>
                <ModelViewer
                  modelUrl={playerAvatar.imageUrl}
                  style={styles.grandmaModel}
                  autoRotate={false}
                />
              </View>
            ) : (
              <View style={styles.grandmaIcon}>
                <UserIcon size={60} color={Colors.neutral.white} />
              </View>
            )}
            <Text style={styles.grandmaLabel}>Grandma</Text>
          </View>

          <Animated.View
            {...panResponder.panHandlers}
            style={[
              styles.armWrapper,
              {
                transform: [
                  { translateY: armPosition },
                  { scale: armScale },
                ],
                opacity: armOpacity,
              },
            ]}
          >
            <Animated.View
              style={[
                styles.arm,
                { transform: [{ scale: shakePulse }] },
              ]}
            >
              <LinearGradient
                colors={
                  currentScenario.hasWeakness
                    ? ['#F44336', '#E53935']
                    : ['#26DE81', '#20BF6B']
                }
                style={styles.armGradient}
              >
                <ArmIcon size={48} color={Colors.neutral.white} />
              </LinearGradient>
            </Animated.View>
            <Text style={styles.armLabel}>
              {!currentScenario.needsShake ? 'Touch & Hold' : 'Shake Phone'}
            </Text>
          </Animated.View>

          {!currentScenario.needsShake && !hasCompletedTest && (
            <View style={styles.hintCard}>
              <Text style={styles.hint}>Touch and try to hold the arm up</Text>
            </View>
          )}

          {currentScenario.needsShake && shakeCount < 3 && (
            <View style={styles.hintCard}>
              <Text style={styles.hint}>Shake your phone to test strength!</Text>
            </View>
          )}
        </View>

        {/* Answer Buttons - Only show after test complete */}
        {hasCompletedTest && (
          <View style={styles.buttonContainer}>
            <Text style={styles.questionText}>Did you notice arm weakness?</Text>

            <TouchableOpacity
              style={[styles.answerButton, styles.yesButton]}
              onPress={() => handleAnswer(true)}
            >
              <Text style={styles.buttonText}>YES - Weak/Drooping</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.answerButton, styles.noButton]}
              onPress={() => handleAnswer(false)}
            >
              <Text style={styles.buttonText}>NO - Strong & Steady</Text>
            </TouchableOpacity>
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
                  {currentScenario.hasWeakness
                    ? 'Arm weakness = Call 911 immediately!'
                    : 'Equal strength in both arms is normal'}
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
  shakeCounterBox: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.accent.yellow,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  shakeCounter: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[900],
  },
  armContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    paddingHorizontal: Spacing.lg,
  },
  grandmaFace: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  modelContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.2)',
    ...Shadows.lg,
  },
  grandmaModel: {
    width: 100,
    height: 100,
  },
  grandmaIcon: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.lg,
  },
  grandmaLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginTop: Spacing.sm,
  },
  armWrapper: {
    alignItems: 'center',
  },
  arm: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    ...Shadows.xl,
    borderWidth: 4,
    borderColor: Colors.neutral.white,
  },
  armGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  armLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  hintCard: {
    marginTop: Spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  hint: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral.white,
    fontWeight: Typography.fontWeight.bold,
    textAlign: 'center',
  },
  buttonContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  questionText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.base,
  },
  answerButton: {
    height: 56,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  yesButton: {
    backgroundColor: Colors.error,
  },
  noButton: {
    backgroundColor: Colors.success,
  },
  buttonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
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
