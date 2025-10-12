import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Accelerometer } from 'expo-sensors';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { usePlayer } from '../context/PlayerContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, CheckIcon, WarningIcon } from '../components/Icons';
import { AudioNarrationService } from '../services/AudioNarrationService';
import { SimpleAnimatedCharacter } from '../components/SimpleAnimatedCharacter';
import { getSimpleGrandmaAnimation } from '../utils/spriteConfigs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const GAME_DURATION = 75; // seconds
const WALK_SPEED = (SCREEN_WIDTH - 180) / GAME_DURATION; // pixels per second
const TILT_CHANGE_INTERVAL = 8; // seconds between direction changes

export const TrayBalanceGame: React.FC = () => {
  const navigation = useNavigation();
  const { completeGame } = usePlayer();

  const [timeElapsed, setTimeElapsed] = useState(0);
  const [score, setScore] = useState(0);
  const [isGameActive, setIsGameActive] = useState(true);
  const [phoneTilt, setPhoneTilt] = useState(0);
  const [grandmaTilt, setGrandmaTilt] = useState(0);
  const [tiltDirection, setTiltDirection] = useState<'left' | 'right'>('right');
  const [distanceWalked, setDistanceWalked] = useState(0);
  const [spillCount, setSpillCount] = useState(0);
  const [startTime] = useState(Date.now());

  const subscriptionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const tiltTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Animation values
  const grandmaX = useRef(new Animated.Value(20)).current;
  const grandmaRotation = useRef(new Animated.Value(0)).current;
  const trayRotation = useRef(new Animated.Value(0)).current;
  const warningPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    AudioNarrationService.speakInstruction(
      "Oh no! Grandma is feeling dizzy and losing balance while carrying food! Tilt your phone to help her stay steady as she walks to the table!"
    );

    startGame();
    return () => {
      cleanup();
      AudioNarrationService.stop();
    };
  }, []);

  useEffect(() => {
    // Check if player is counter-balancing correctly
    const isBalancing =
      (tiltDirection === 'left' && phoneTilt > 0.2) ||
      (tiltDirection === 'right' && phoneTilt < -0.2);

    if (isBalancing) {
      // Good balance - reduce grandma's tilt
      setGrandmaTilt((prev) => {
        const newTilt = prev * 0.9; // Gradually stabilize
        return Math.abs(newTilt) < 0.05 ? 0 : newTilt;
      });
      setScore((s) => s + 2);
    } else {
      // Not balancing well - grandma tilts more
      setGrandmaTilt((prev) => {
        const targetTilt = tiltDirection === 'left' ? -0.6 : 0.6;
        const newTilt = prev + (targetTilt - prev) * 0.05;
        return newTilt;
      });
    }

    // Check if grandma is tilting too much (spill food)
    if (Math.abs(grandmaTilt) > 0.5) {
      handleSpill();
    }

    // Update animations
    Animated.spring(grandmaRotation, {
      toValue: grandmaTilt,
      useNativeDriver: true,
      friction: 8,
    }).start();

    Animated.spring(trayRotation, {
      toValue: grandmaTilt * 1.5,
      useNativeDriver: true,
      friction: 6,
    }).start();

    // Pulse warning
    if (Math.abs(grandmaTilt) > 0.4) {
      Animated.sequence([
        Animated.timing(warningPulse, {
          toValue: 1.2,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(warningPulse, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [phoneTilt, grandmaTilt, tiltDirection]);

  const startGame = () => {
    Accelerometer.setUpdateInterval(100);

    subscriptionRef.current = Accelerometer.addListener((data) => {
      if (!isGameActive) return;
      const normalizedX = Math.max(-1, Math.min(1, data.x));
      setPhoneTilt(normalizedX);
    });

    // Main game timer
    timerRef.current = setInterval(() => {
      setTimeElapsed((prev) => {
        const newTime = prev + 1;

        // Update walking progress
        setDistanceWalked(newTime * WALK_SPEED);
        Animated.timing(grandmaX, {
          toValue: 20 + newTime * WALK_SPEED,
          duration: 1000,
          useNativeDriver: true,
        }).start();

        if (newTime >= GAME_DURATION) {
          finishGame(true);
          return GAME_DURATION;
        }
        return newTime;
      });
    }, 1000);

    // Tilt direction changes
    tiltTimerRef.current = setInterval(() => {
      // Randomly change tilt direction
      const newDirection = Math.random() > 0.5 ? 'left' : 'right';
      setTiltDirection(newDirection);

      // Announce the change
      const message = newDirection === 'left'
        ? "Grandma is tilting left! Tilt your phone right to help!"
        : "Grandma is tilting right! Tilt your phone left to help!";
      AudioNarrationService.speakInstruction(message);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }, TILT_CHANGE_INTERVAL * 1000);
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
    if (tiltTimerRef.current) {
      clearInterval(tiltTimerRef.current);
      tiltTimerRef.current = null;
    }
  };

  const handleSpill = () => {
    if (spillCount >= 3) {
      finishGame(false);
      return;
    }

    setSpillCount((prev) => prev + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    AudioNarrationService.speakEncouragement("Oops! The tray is tilting! Steady it!");

    // Reset grandma tilt a bit
    setGrandmaTilt(0);
  };

  const finishGame = async (success: boolean) => {
    setIsGameActive(false);
    cleanup();

    const timeTaken = Date.now() - startTime;
    const badges = [];

    if (success && spillCount === 0) {
      badges.push('perfect_balance');
    }

    if (success) {
      await AudioNarrationService.speakSuccess(
        `Amazing! You helped Grandma safely deliver the food! Sudden loss of balance and dizziness are important stroke warning signs. If someone has trouble walking or feels dizzy, call 911!`
      );
    } else {
      await AudioNarrationService.speakEncouragement(
        "Grandma couldn't keep her balance. Sudden dizziness is a serious stroke symptom that needs immediate medical attention!"
      );
    }

    await completeGame({
      gameType: 'balance_challenge',
      score,
      correctAnswers: success ? GAME_DURATION : timeElapsed,
      totalQuestions: GAME_DURATION,
      pointsEarned: score,
      timeTaken,
      badgesEarned: badges,
    });

    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        // @ts-expect-error - Navigation params are correctly typed at runtime
        navigation.navigate('GameHub');
      }
    }, 2000);
  };

  const handleGoBack = () => {
    cleanup();
    AudioNarrationService.stop();
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // @ts-expect-error - Navigation params are correctly typed at runtime
      navigation.navigate('GameHub');
    }
  };

  const progressPercentage = (timeElapsed / GAME_DURATION) * 100;
  const isDangerous = Math.abs(grandmaTilt) > 0.4;

  return (
    <LinearGradient colors={Colors.gradients.warm} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Balance Challenge</Text>
            <Text style={styles.headerSubtitle}>Help Grandma stay steady!</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Time</Text>
            <Text style={styles.statValue}>{timeElapsed}s / {GAME_DURATION}s</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Spills</Text>
            <Text style={[styles.statValue, spillCount > 0 && { color: Colors.warning }]}>
              {spillCount} / 3
            </Text>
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

        {/* Game Area - Kitchen/Dining Room */}
        <View style={styles.gameArea}>
          <LinearGradient
            colors={['#F5DEB3', '#FFE4B5']}
            style={styles.roomGradient}
          >
            {/* Table (destination) */}
            <View style={styles.table}>
              <View style={styles.tableTop} />
              <Text style={styles.tableLabel}>TABLE</Text>
            </View>

            {/* Floor */}
            <View style={styles.floor}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={styles.floorPlank} />
              ))}
            </View>

            {/* Grandma with Tray */}
            <Animated.View
              style={[
                styles.grandmaContainer,
                {
                  transform: [
                    { translateX: grandmaX },
                    { rotate: grandmaRotation.interpolate({
                      inputRange: [-1, 1],
                      outputRange: ['-15deg', '15deg'],
                    })},
                  ],
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.tray,
                  {
                    transform: [{ rotate: trayRotation.interpolate({
                      inputRange: [-1, 1],
                      outputRange: ['-25deg', '25deg'],
                    })}],
                  },
                ]}
              >
                <LinearGradient
                  colors={isDangerous ? ['#FF6B6B', '#FF5252'] : ['#8B4513', '#A0522D']}
                  style={styles.trayGradient}
                >
                  <Text style={styles.foodEmoji}>🍕</Text>
                  <Text style={styles.foodEmoji}>🥗</Text>
                </LinearGradient>
              </Animated.View>

              <SimpleAnimatedCharacter
                {...getSimpleGrandmaAnimation('worried')}
                autoPlay={true}
                style={styles.grandmaSprite}
              />
            </Animated.View>
          </LinearGradient>
        </View>

        {/* Direction Indicator */}
        <Animated.View style={[styles.directionCard, { transform: [{ scale: warningPulse }] }]}>
          <LinearGradient
            colors={isDangerous ? ['#FF6B6B', '#FF5252'] : ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
            style={styles.directionGradient}
          >
            <View style={styles.directionTitleContainer}>
              {isDangerous && <WarningIcon size={20} color={Colors.neutral.white} />}
              <Text style={[styles.directionTitle, isDangerous && { color: Colors.neutral.white }]}>
                {isDangerous ? 'LOSING BALANCE!' : 'Keep Steady!'}
              </Text>
            </View>
            <Text style={[styles.directionText, isDangerous && { color: Colors.neutral.white }]}>
              Grandma tilting {tiltDirection}! Tilt phone {tiltDirection === 'left' ? 'RIGHT' : 'LEFT'}!
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Education Banner */}
        <View style={styles.educationBanner}>
          <LinearGradient
            colors={['rgba(76,175,80,0.9)', 'rgba(69,160,73,0.9)']}
            style={styles.educationGradient}
          >
            <CheckIcon size={20} color={Colors.neutral.white} />
            <Text style={styles.educationText}>
              Sudden dizziness and loss of balance are stroke warning signs!
            </Text>
          </LinearGradient>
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
    alignItems: 'center',
    ...Shadows.md,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
    marginBottom: 2,
  },
  statValue: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[600],
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.base,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.full,
  },
  gameArea: {
    flex: 1,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  roomGradient: {
    flex: 1,
    position: 'relative',
  },
  table: {
    position: 'absolute',
    right: 20,
    top: '40%',
    width: 80,
    height: 60,
    backgroundColor: '#8B4513',
    borderRadius: BorderRadius.md,
    ...Shadows.md,
  },
  tableTop: {
    width: '100%',
    height: 8,
    backgroundColor: '#A0522D',
    borderTopLeftRadius: BorderRadius.md,
    borderTopRightRadius: BorderRadius.md,
  },
  tableLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginTop: 4,
  },
  floor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  floorPlank: {
    height: 2,
    backgroundColor: 'rgba(139,69,19,0.2)',
    marginBottom: 15,
  },
  grandmaContainer: {
    position: 'absolute',
    bottom: 100,
    width: 120,
    height: 150,
    alignItems: 'center',
  },
  tray: {
    position: 'absolute',
    top: -20,
    width: 80,
    height: 30,
    zIndex: 10,
  },
  trayGradient: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: BorderRadius.md,
    justifyContent: 'space-around',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.2)',
    ...Shadows.md,
  },
  foodEmoji: {
    fontSize: 16,
  },
  grandmaSprite: {
    width: 100,
    height: 100,
    marginTop: 20,
  },
  directionCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  directionGradient: {
    padding: Spacing.base,
    alignItems: 'center',
  },
  directionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 4,
  },
  directionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
  },
  directionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[700],
    textAlign: 'center',
  },
  educationBanner: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  educationGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  educationText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    flex: 1,
  },
});
