import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { usePlayer } from '../context/PlayerContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, WarningIcon, MuscleIcon } from '../components/Icons';
import { SimpleAnimatedCharacter } from '../components/SimpleAnimatedCharacter';
import { getSimpleGrandmaAnimation } from '../utils/spriteConfigs';
import { handleEquipmentUnlock } from '../utils/equipment-unlock-helper';
import { CloudTTSService } from '../services/CloudTTSService';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

interface FallingSpoon {
  id: number;
  position: Animated.Value;
  caught: boolean;
  x: number;
}

const TARGET_CATCHES = 10; // Exactly 10 spoons to catch
const MAX_MISSES = 5; // Can only miss 5 spoons

interface ArmsChallengeGameProps {
  route?: {
    params?: {
      returnToStory?: boolean;
      nextSceneIndex?: number;
    };
  };
}

export const ArmsChallengeGame: React.FC<ArmsChallengeGameProps> = ({ route }) => {
  const navigation = useNavigation();
  const { profile, completeGame } = usePlayer();
  const { returnToStory, nextSceneIndex } = route?.params || {};

  const [spoonsCaught, setSpoonsCaught] = useState(0);
  const [spoonsMissed, setSpoonsMissed] = useState(0);
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(true);
  const [fallingSpoons, setFallingSpoons] = useState<FallingSpoon[]>([]);
  const [startTime] = useState(Date.now());

  const spawnIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const nextSpoonIdRef = useRef(0);

  useEffect(() => {
    CloudTTSService.speakCharacter(
      'grandma',
      'Oh no! My arm feels so weak! Can you help me catch these 10 spoons before they fall?'
    );

    startSpawning();

    return () => {
      if (spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current);
      }
      CloudTTSService.stop();
    };
  }, []);

  useEffect(() => {
    if (spoonsCaught >= TARGET_CATCHES) {
      finishGame(true);
    } else if (spoonsMissed >= MAX_MISSES) {
      finishGame(false);
    }
  }, [spoonsCaught, spoonsMissed]);

  const startSpawning = () => {
    const spawn = () => {
      if (!gameActive) return;

      // Slower spawn rate - 1.8 seconds between spoons
      const spawnInterval = 1800;

      spawnSpoon();

      spawnIntervalRef.current = setTimeout(spawn, spawnInterval);
    };

    spawn();
  };

  const spawnSpoon = () => {
    if (!gameActive) return;
    if (spoonsCaught + fallingSpoons.length >= TARGET_CATCHES) {
      // Don't spawn more than 10 total spoons
      return;
    }

    // Slower falling speed - 3.5 seconds to fall
    const fallDuration = 3500;

    // Use ref for ID to avoid stale closure issues
    const spoonId = nextSpoonIdRef.current;
    nextSpoonIdRef.current += 1;

    const newSpoon: FallingSpoon = {
      id: spoonId,
      position: new Animated.Value(-80),
      caught: false,
      x: Math.random() * (SCREEN_WIDTH - 100) + 20, // Random x position with padding
    };

    setFallingSpoons(prev => [...prev, newSpoon]);

    // Animate the spoon falling
    Animated.timing(newSpoon.position, {
      toValue: SCREEN_HEIGHT,
      duration: fallDuration,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !newSpoon.caught) {
        handleMissedSpoon(newSpoon.id);
      }
    });
  };

  const handleCatchSpoon = (spoon: FallingSpoon) => {
    if (spoon.caught || !gameActive) return;

    spoon.caught = true;
    spoon.position.stopAnimation();

    const points = 100;

    setSpoonsCaught(prev => prev + 1);
    setScore(prev => prev + points);

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    CloudTTSService.speakCharacter('sam', 'Got it!');

    // Remove spoon from array
    setFallingSpoons(prev => prev.filter(s => s.id !== spoon.id));

    // Encourage progress
    const newTotal = spoonsCaught + 1;
    if (newTotal === 5) {
      CloudTTSService.speakCharacter('grandma', 'Halfway there! You\'re doing great!');
    } else if (newTotal === 8) {
      CloudTTSService.speakCharacter('grandma', 'Almost done! Just 2 more!');
    }
  };

  const handleMissedSpoon = (spoonId: number) => {
    setSpoonsMissed(prev => prev + 1);
    setFallingSpoons(prev => prev.filter(s => s.id !== spoonId));

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    CloudTTSService.speakCharacter('grandma', 'Oh no!');
  };

  const finishGame = async (success: boolean) => {
    setGameActive(false);

    if (spawnIntervalRef.current) {
      clearInterval(spawnIntervalRef.current);
    }

    const timeTaken = Date.now() - startTime;

    if (success) {
      await CloudTTSService.speakCharacter(
        'grandma',
        'Thank you so much! You helped me catch all 10 spoons! Remember, sudden weakness in one arm is a stroke warning sign - always call 911!'
      );

      const result = {
        gameType: 'arms_challenge' as const,
        score,
        correctAnswers: spoonsCaught,
        totalQuestions: TARGET_CATCHES,
        pointsEarned: score,
        timeTaken,
        badgesEarned: spoonsMissed === 0 ? ['perfect_catch'] : [],
      };

      await completeGame(result);

      // Handle story mode progression
      if (returnToStory && nextSceneIndex !== undefined) {
        setTimeout(() => {
          // @ts-expect-error - Navigation params are correctly typed at runtime
          navigation.navigate('RPGStory', {
            resumeFromScene: nextSceneIndex,
          });
        }, 2000);
      } else if (profile) {
        const unlocked = handleEquipmentUnlock(navigation as any, profile, result);
        if (!unlocked) {
          setTimeout(() => {
            navigation.goBack();
          }, 2000);
        }
      } else {
        setTimeout(() => {
          navigation.goBack();
        }, 2000);
      }
    } else {
      await CloudTTSService.speakCharacter(
        'grandma',
        'My arm is just too weak today. Remember, sudden arm weakness on one side is a serious stroke symptom. Call 911 immediately!'
      );
      setTimeout(() => {
        if (returnToStory && nextSceneIndex !== undefined) {
          // @ts-expect-error - Navigation params are correctly typed at runtime
          navigation.navigate('RPGStory', {
            resumeFromScene: nextSceneIndex,
          });
        } else {
          navigation.goBack();
        }
      }, 3000);
    }
  };

  const handleGoBack = () => {
    setGameActive(false);
    if (spawnIntervalRef.current) {
      clearInterval(spawnIntervalRef.current);
    }
    CloudTTSService.stop();
    navigation.goBack();
  };

  const progressPercent = (spoonsCaught / TARGET_CATCHES) * 100;

  return (
    <LinearGradient colors={Colors.gradients.sunset} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Arms Challenge</Text>
            <Text style={styles.headerSubtitle}>Catch falling spoons!</Text>
          </View>
        </View>

        {/* Score Display */}
        <View style={styles.scoreContainer}>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Caught</Text>
            <Text style={styles.scoreValue}>{spoonsCaught}/{TARGET_CATCHES}</Text>
          </View>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Missed</Text>
            <Text style={[styles.scoreValue, spoonsMissed > 3 && { color: Colors.error }]}>
              {spoonsMissed}/{MAX_MISSES}
            </Text>
          </View>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
        </View>

        {/* Grandma Character */}
        <View style={styles.grandmaContainer}>
          <SimpleAnimatedCharacter
            {...getSimpleGrandmaAnimation('worried')}
            autoPlay={true}
            style={styles.grandmaImage}
          />
          <Text style={styles.grandmaText}>Help me catch the spoons!</Text>
        </View>

        {/* Game Area */}
        <View style={styles.gameArea}>
          {fallingSpoons.map((spoon) => (
            <Animated.View
              key={spoon.id}
              style={[
                styles.fallingSpoon,
                {
                  left: spoon.x,
                  transform: [{ translateY: spoon.position }],
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => handleCatchSpoon(spoon)}
                activeOpacity={0.7}
                style={styles.spoonTouchable}
              >
                <Text style={styles.spoonEmoji}>🥄</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}

          {/* Ground indicator */}
          <View style={styles.ground}>
            <LinearGradient
              colors={['rgba(139,69,19,0.85)', 'rgba(101,67,33,0.95)']}
              style={styles.groundGradient}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <WarningIcon size={20} color={Colors.neutral.white} />
                <Text style={styles.groundText}>DON'T LET THEM DROP!</Text>
                <WarningIcon size={20} color={Colors.neutral.white} />
              </View>
            </LinearGradient>
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructionBanner}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <MuscleIcon size={20} color={Colors.neutral.white} />
            <Text style={styles.instructionText}>
              Tap the falling spoons to catch them! Sudden arm weakness is a stroke warning sign!
            </Text>
          </View>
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
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  scoreContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  scoreCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    alignItems: 'center',
    ...Shadows.md,
  },
  scoreLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
    marginBottom: 2,
  },
  scoreValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[600],
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.full,
  },
  grandmaContainer: {
    alignItems: 'center',
    marginBottom: Spacing.base,
    marginTop: Spacing.sm,
  },
  grandmaImage: {
    width: 100,
    height: 100,
  },
  grandmaText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
    marginHorizontal: Spacing.lg,
  },
  fallingSpoon: {
    position: 'absolute',
    top: 0,
  },
  spoonTouchable: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: BorderRadius.full,
    borderWidth: 4,
    borderColor: Colors.neutral.white,
    ...Shadows.xl,
  },
  spoonEmoji: {
    fontSize: 48,
  },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  groundGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.error,
  },
  groundText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
  instructionBanner: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  instructionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    lineHeight: 20,
  },
});
