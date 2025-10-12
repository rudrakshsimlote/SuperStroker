import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Accelerometer } from 'expo-sensors';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { usePlayer } from '../context/PlayerContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, WarningIcon, CheckIcon, DropletIcon } from '../components/Icons';
import { CloudTTSService } from '../services/CloudTTSService';
import { handleEquipmentUnlock, handleCertificateNavigation } from '../utils/equipment-unlock-helper';
import { SimpleAnimatedCharacter } from '../components/SimpleAnimatedCharacter';
import { getSimpleGrandmaAnimation } from '../utils/spriteConfigs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const GAME_DURATION = 30; // 30 seconds - fast paced for children
const TILT_THRESHOLD = 0.3; // How much tilt before problems
const DIRECTION_CHANGE_INTERVALS = [8, 16, 24]; // When Granny changes tilt direction (in seconds elapsed)

interface BalanceChallengeGameProps {
  route?: {
    params?: {
      returnToStory?: boolean;
      nextSceneIndex?: number;
    };
  };
}

export const BalanceChallengeGame: React.FC<BalanceChallengeGameProps> = ({ route }) => {
  const navigation = useNavigation();
  const { profile, completeGame } = usePlayer();
  const { returnToStory, nextSceneIndex } = route?.params || {};

  const [timeRemaining, setTimeRemaining] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [isGameActive, setIsGameActive] = useState(true);
  const [phoneTilt, setPhoneTilt] = useState(0);
  const [grannyTiltDirection, setGrannyTiltDirection] = useState<'left' | 'right' | 'neutral'>('neutral');
  const [currentTiltAmount, setCurrentTiltAmount] = useState(0);
  const [spills, setSpills] = useState(0);
  const [perfectBalanceTime, setPerfectBalanceTime] = useState(0);
  const [startTime] = useState(Date.now());
  const [hasStartedTilting, setHasStartedTilting] = useState(false);

  const subscriptionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const tiltIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSpillTime = useRef<number>(0);

  // Animation values
  const grannyPosition = useRef(new Animated.Value(0)).current;
  const grannyRotation = useRef(new Animated.Value(0)).current;
  const trayShake = useRef(new Animated.Value(0)).current;
  const spillAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    CloudTTSService.speakCharacter('narrator',
      "Help Grandma carry her tray of food to the table! She'll start losing balance midway. Tilt your phone the opposite way to keep her steady!"
    );

    startGame();
    return () => {
      cleanup();
      CloudTTSService.stop();
    };
  }, []);

  // Handle tilt direction changes at specific intervals
  useEffect(() => {
    const elapsed = GAME_DURATION - timeRemaining;

    // Start tilting at 4 seconds (earlier for faster pace)
    if (!hasStartedTilting && elapsed >= 4) {
      setHasStartedTilting(true);
      setGrannyTiltDirection('right');
      CloudTTSService.speakCharacter('grandma', "Oh! Feeling wobbly!");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Change direction at specified intervals
    if (DIRECTION_CHANGE_INTERVALS.includes(elapsed)) {
      setGrannyTiltDirection(prev => {
        const newDir = prev === 'right' ? 'left' : 'right';
        const messages = ["Whoa!", "Getting dizzy!", "Help me balance!"];
        CloudTTSService.speakCharacter('grandma', messages[Math.floor(Math.random() * messages.length)]);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return newDir;
      });
    }
  }, [timeRemaining, hasStartedTilting]);

  // Update Granny's tilt based on direction
  useEffect(() => {
    if (!isGameActive || !hasStartedTilting) return;

    tiltIntervalRef.current = setInterval(() => {
      setCurrentTiltAmount(prev => {
        if (grannyTiltDirection === 'neutral') return 0;

        const direction = grannyTiltDirection === 'right' ? 1 : -1;
        const tiltSpeed = 0.018; // Much faster tilt increase for 30-second game
        const newTilt = Math.min(0.8, Math.max(-0.8, prev + (direction * tiltSpeed)));
        return newTilt;
      });
    }, 50);

    return () => {
      if (tiltIntervalRef.current) {
        clearInterval(tiltIntervalRef.current);
      }
    };
  }, [grannyTiltDirection, isGameActive, hasStartedTilting]);

  // Calculate combined tilt and check balance
  useEffect(() => {
    const combinedTilt = currentTiltAmount + phoneTilt;
    const absTilt = Math.abs(combinedTilt);

    // Rotate Granny based on combined tilt
    const rotation = Math.max(-45, Math.min(45, combinedTilt * 50));
    Animated.spring(grannyRotation, {
      toValue: rotation,
      useNativeDriver: true,
      friction: 5,
      tension: 40,
    }).start();

    if (!isGameActive) return;

    // Perfect balance
    if (absTilt < TILT_THRESHOLD * 0.4) {
      setPerfectBalanceTime(prev => prev + 1);
      setScore(prev => prev + 3);
    }
    // Good balance
    else if (absTilt < TILT_THRESHOLD) {
      setScore(prev => prev + 2);
    }
    // Danger - spilling!
    else if (absTilt > TILT_THRESHOLD * 1.8) {
      triggerSpill();
    }
  }, [currentTiltAmount, phoneTilt, isGameActive]);

  const startGame = () => {
    Accelerometer.setUpdateInterval(100);

    subscriptionRef.current = Accelerometer.addListener((data) => {
      if (!isGameActive) return;
      // Higher sensitivity - multiply by 2 for less phone rotation needed
      const normalizedTilt = Math.max(-1, Math.min(1, data.x * 2));
      setPhoneTilt(normalizedTilt);
    });

    // Granny walks across screen
    Animated.timing(grannyPosition, {
      toValue: SCREEN_WIDTH - 100,
      duration: GAME_DURATION * 1000,
      useNativeDriver: true,
    }).start();

    // Game timer
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          finishGame(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const triggerSpill = () => {
    const now = Date.now();

    // Prevent spam spills (max once per second)
    if (now - lastSpillTime.current < 1000) return;
    lastSpillTime.current = now;

    setSpills(prev => prev + 1);

    // Shake tray animation
    Animated.sequence([
      Animated.timing(trayShake, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(trayShake, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Spill effect
    Animated.sequence([
      Animated.timing(spillAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(spillAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Game over if too many spills
    if (spills >= 5) {
      finishGame(false);
    }
  };

  const cleanup = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (tiltIntervalRef.current) {
      clearInterval(tiltIntervalRef.current);
      tiltIntervalRef.current = null;
    }
  };

  const finishGame = async (success: boolean) => {
    setIsGameActive(false);
    cleanup();

    const timeTaken = Date.now() - startTime;
    const isFlawless = spills === 0;

    if (success) {
      let message = isFlawless
        ? `PERFECT! No spills! You kept Grandma perfectly balanced!`
        : `Great job! Grandma made it to the table! You had ${spills} small spills but kept her safe.`;

      await CloudTTSService.speakSuccess(message + " Loss of balance is a key stroke sign. Always call 911!");

      const result = {
        gameType: 'balance_challenge' as const,
        score,
        correctAnswers: isFlawless ? 10 : Math.max(0, 10 - spills),
        totalQuestions: 10,
        pointsEarned: score,
        timeTaken,
        badgesEarned: isFlawless ? ['balance_master'] : [],
      };

      // Complete game and check if all games are now finished
      const allGamesComplete = await completeGame(result);

      // Handle story mode progression
      if (returnToStory && nextSceneIndex !== undefined) {
        setTimeout(() => {
          // @ts-expect-error - Navigation params are correctly typed at runtime
          navigation.navigate('RPGStory', {
            resumeFromScene: nextSceneIndex,
          });
        }, 2000);
      } else if (profile) {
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
    } else {
      await CloudTTSService.speakCharacter('grandma',
        "Oh no! Too many spills! Loss of balance is a serious stroke symptom. Remember: call 911 immediately if someone suddenly can't balance!"
      );

      // Still record completion even on failure (with reduced score)
      const result = {
        gameType: 'balance_challenge' as const,
        score: Math.floor(score * 0.5), // 50% of score on failure
        correctAnswers: Math.max(1, 10 - spills), // Always at least 1 for attempting
        totalQuestions: 10,
        pointsEarned: Math.floor(score * 0.5),
        timeTaken,
        badgesEarned: [],
      };

      const allGamesComplete = await completeGame(result);

      setTimeout(() => {
        if (returnToStory && nextSceneIndex !== undefined) {
          // @ts-expect-error - Navigation params are correctly typed at runtime
          navigation.navigate('RPGStory', {
            resumeFromScene: nextSceneIndex,
          });
        } else {
          // Check for equipment unlock even on failure
          if (profile) {
            const showedCertificate = handleCertificateNavigation(navigation as any, allGamesComplete);
            if (!showedCertificate) {
              handleEquipmentUnlock(navigation as any, profile, result);
            }
          }
          navigation.goBack();
        }
      }, 3000);
    }
  };

  const handleGoBack = () => {
    cleanup();
    CloudTTSService.stop();
    navigation.goBack();
  };

  const combinedTilt = currentTiltAmount + phoneTilt;
  const isBalanced = Math.abs(combinedTilt) < TILT_THRESHOLD;
  const isDangerous = Math.abs(combinedTilt) > TILT_THRESHOLD * 1.5;

  const getGrandmaState = () => {
    if (isDangerous) return 'dizzy';
    if (!isBalanced && hasStartedTilting) return 'worried';
    return 'happy';
  };

  const progressPercent = ((GAME_DURATION - timeRemaining) / GAME_DURATION) * 100;

  return (
    <LinearGradient colors={Colors.gradients.sunset} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Balance Challenge</Text>
            <Text style={styles.headerSubtitle}>Help Granny reach the table!</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Time</Text>
            <Text style={styles.statValue}>{timeRemaining}s</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Score</Text>
            <Text style={styles.statValue}>{score}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Spills</Text>
            <Text style={[styles.statValue, spills > 3 && { color: Colors.error }]}>
              {spills}/5
            </Text>
          </View>
        </View>

        {/* Progress Bar - Walking to table */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
          <View style={styles.tableIcon}>
            <Text style={styles.tableEmoji}>🍽️</Text>
          </View>
        </View>

        {/* Instruction */}
        <View style={styles.instructionCard}>
          <Text style={styles.instructionText}>
            {!hasStartedTilting
              ? "Granny is walking to the table..."
              : `Tilt your phone ${grannyTiltDirection === 'right' ? 'LEFT ←' : 'RIGHT →'} to balance her!`}
          </Text>
        </View>

        {/* Game Scene */}
        <View style={styles.gameArea}>
          <LinearGradient
            colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
            style={styles.gameGradient}
          >
            {/* Walking path */}
            <View style={styles.pathLine} />

            {/* Granny with Tray */}
            <Animated.View
              style={[
                styles.grannyContainer,
                {
                  transform: [
                    { translateX: grannyPosition },
                    { rotate: grannyRotation.interpolate({
                        inputRange: [-45, 45],
                        outputRange: ['-45deg', '45deg'],
                      })
                    },
                  ],
                },
              ]}
            >
              {/* Tray above Granny */}
              <Animated.View
                style={[
                  styles.tray,
                  {
                    transform: [
                      {
                        translateX: trayShake.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 10],
                        })
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.trayPlate}>
                  <Text style={styles.foodEmoji}>🍲</Text>
                  <Text style={styles.foodEmoji}>🥗</Text>
                </View>
              </Animated.View>

              {/* Granny Character */}
              <SimpleAnimatedCharacter
                {...getSimpleGrandmaAnimation(getGrandmaState())}
                autoPlay={true}
                style={styles.grannyImage}
              />

              {/* Spill indicator */}
              <Animated.View
                style={[
                  styles.spillIndicator,
                  { opacity: spillAnim },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <DropletIcon size={20} color={Colors.neutral.white} />
                  <Text style={styles.spillText}>SPILL!</Text>
                </View>
              </Animated.View>
            </Animated.View>
          </LinearGradient>
        </View>

        {/* Balance Indicator */}
        <View style={styles.balanceSection}>
          <View
            style={[
              styles.balanceIndicator,
              {
                backgroundColor: Math.abs(combinedTilt) < TILT_THRESHOLD * 0.4
                  ? '#00FF00'
                  : isBalanced
                  ? Colors.success
                  : isDangerous
                  ? '#FF0000'
                  : '#FFA500',
              },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {Math.abs(combinedTilt) < TILT_THRESHOLD * 0.4 ? (
                <>
                  <CheckIcon size={20} color={Colors.neutral.white} />
                  <CheckIcon size={20} color={Colors.neutral.white} />
                  <Text style={styles.balanceText}>PERFECT!</Text>
                </>
              ) : isBalanced ? (
                <>
                  <CheckIcon size={20} color={Colors.neutral.white} />
                  <Text style={styles.balanceText}>Balanced</Text>
                </>
              ) : isDangerous ? (
                <>
                  <WarningIcon size={20} color={Colors.neutral.white} />
                  <Text style={styles.balanceText}>SPILLING!</Text>
                </>
              ) : (
                <Text style={styles.balanceText}>~ Tilting</Text>
              )}
            </View>
          </View>
          <Text style={styles.balanceHint}>
            Tilt your phone opposite to Granny's lean!
          </Text>
        </View>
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
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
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
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    overflow: 'visible',
    marginBottom: Spacing.base,
    position: 'relative',
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.accent.lime,
    borderRadius: BorderRadius.full,
  },
  tableIcon: {
    position: 'absolute',
    right: -10,
    top: -15,
  },
  tableEmoji: {
    fontSize: 32,
  },
  instructionCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    ...Shadows.md,
  },
  instructionText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[800],
    textAlign: 'center',
  },
  gameArea: {
    flex: 1,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.lg,
  },
  gameGradient: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
  },
  pathLine: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  grannyContainer: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    alignItems: 'center',
  },
  tray: {
    marginBottom: Spacing.xs,
  },
  trayPlate: {
    flexDirection: 'row',
    backgroundColor: 'rgba(139,69,19,0.8)',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    gap: Spacing.xs,
    borderWidth: 2,
    borderColor: 'rgba(101,67,33,0.9)',
    ...Shadows.md,
  },
  foodEmoji: {
    fontSize: 24,
  },
  grannyImage: {
    width: 80,
    height: 80,
  },
  spillIndicator: {
    position: 'absolute',
    top: -40,
    backgroundColor: 'rgba(255,0,0,0.9)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.neutral.white,
  },
  spillText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  balanceSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    alignItems: 'center',
  },
  balanceIndicator: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.base,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xs,
    ...Shadows.lg,
  },
  balanceText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  balanceHint: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    paddingHorizontal: Spacing.base,
  },
});
