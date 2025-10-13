import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { PlayIcon, TrophyIcon, HeartIcon } from '../components/Icons';
import { CloudTTSService } from '../services/CloudTTSService';
import { HapticService } from '../services/HapticService';
import { SimpleAnimatedCharacter } from '../components/SimpleAnimatedCharacter';
import { getSimpleGrandmaAnimation, getSimpleSamAnimation } from '../utils/spriteConfigs';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const StartScreen: React.FC = () => {
  const navigation = useNavigation();

  // Animations
  const fadeIn = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;
  const characterBounce = useRef(new Animated.Value(0)).current;
  const buttonPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Simple fade in
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Title entrance
    Animated.spring(titleScale, {
      toValue: 1,
      tension: 50,
      friction: 7,
      delay: 200,
      useNativeDriver: true,
    }).start();

    // Character bounce
    Animated.loop(
      Animated.sequence([
        Animated.timing(characterBounce, {
          toValue: -15,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(characterBounce, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Button pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulse, {
          toValue: 1.05,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(buttonPulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Welcome narration
    setTimeout(() => {
      CloudTTSService.speakCharacter('narrator',
        'Welcome, hero! Help Grandma by learning the BE FAST stroke signs. Are you ready?'
      );
    }, 1000);

    return () => {
      CloudTTSService.stop();
    };
  }, []);

  const handleStart = () => {
    HapticService.buttonPress();
    CloudTTSService.speakCharacter('sam', "Let's begin your hero training!");
    // Navigate to onboarding to create profile
    setTimeout(() => {
      navigation.navigate('Onboarding' as never);
    }, 500);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Colors.gradients.hero}
        style={styles.background}
      >
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          <Animated.View style={[styles.content, { opacity: fadeIn }]}>
            {/* Title */}
            <Animated.View
              style={[
                styles.titleContainer,
                { transform: [{ scale: titleScale }] },
              ]}
            >
              <View style={styles.logoContainer}>
                <Text style={styles.superheroEmoji}>🦸</Text>
              </View>
              <Text style={styles.title}>STROKE SUPERHERO</Text>
              <Text style={styles.subtitle}>Help Save Grandma's Life!</Text>
            </Animated.View>

            {/* Characters */}
            <Animated.View
              style={[
                styles.characterArea,
                { transform: [{ translateY: characterBounce }] },
              ]}
            >
              <View style={styles.charactersRow}>
                {/* Sam */}
                <View style={styles.characterCard}>
                  <SimpleAnimatedCharacter
                    {...getSimpleSamAnimation('happy')}
                    autoPlay={true}
                    style={styles.characterImage}
                  />
                  <Text style={styles.characterLabel}>Sam</Text>
                </View>

                {/* Heart Icon */}
                <View style={styles.heartContainer}>
                  <HeartIcon size={48} color="#FF6B6B" />
                </View>

                {/* Grandma */}
                <View style={styles.characterCard}>
                  <SimpleAnimatedCharacter
                    {...getSimpleGrandmaAnimation('happy')}
                    autoPlay={true}
                    style={styles.characterImage}
                  />
                  <Text style={styles.characterLabel}>Grandma</Text>
                </View>
              </View>
            </Animated.View>

            {/* BE FAST Info */}
            <View style={styles.beFastContainer}>
              <Text style={styles.beFastTitle}>Learn the BE FAST Signs</Text>
              <View style={styles.beFastBadges}>
                {['B', 'E', 'F', 'A', 'S', 'T'].map((letter) => (
                  <View key={letter} style={styles.beFastBadge}>
                    <Text style={styles.beFastLetter}>{letter}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Start Button */}
            <Animated.View
              style={[
                styles.buttonContainer,
                { transform: [{ scale: buttonPulse }] },
              ]}
            >
              <TouchableOpacity
                style={styles.startButton}
                onPress={handleStart}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[Colors.accent.orange, Colors.accent.pink]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.startButtonGradient}
                >
                  <PlayIcon size={32} color={Colors.neutral.white} />
                  <Text style={styles.startButtonText}>START ADVENTURE</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Mission Statement */}
            <View style={styles.missionContainer}>
              <Text style={styles.missionText}>
                Become a superhero and learn how to recognize stroke signs to save lives! 🚨
              </Text>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-evenly',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
  // Title Section
  titleContainer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.neutral.white,
    ...Shadows.xl,
  },
  superheroEmoji: {
    fontSize: 60,
  },
  title: {
    fontSize: 42,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.accent.yellow,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  // Characters Section
  characterArea: {
    width: '100%',
  },
  charactersRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
  },
  characterCard: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  characterImage: {
    width: 120,
    height: 120,
  },
  characterLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  heartContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  // BE FAST Section
  beFastContainer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  beFastTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  beFastBadges: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  beFastBadge: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.neutral.white,
    ...Shadows.md,
  },
  beFastLetter: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  // Button Section
  buttonContainer: {
    width: '100%',
  },
  startButton: {
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.xl,
  },
  startButtonGradient: {
    flexDirection: 'row',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  startButtonText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    letterSpacing: 1,
  },
  // Mission Section
  missionContainer: {
    paddingHorizontal: Spacing.md,
  },
  missionText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    textAlign: 'center',
    lineHeight: 24,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
