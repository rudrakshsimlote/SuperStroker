import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Image,
  Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { CloudTTSService } from '../services/CloudTTSService';
import { PlayIcon, ArrowLeftIcon, SpeakerIcon } from '../components/Icons';
import { SimpleAnimatedCharacter } from '../components/SimpleAnimatedCharacter';
import { getSimpleGrandmaAnimation } from '../utils/spriteConfigs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface StoryScene {
  letter: 'B' | 'E' | 'F' | 'A' | 'S' | 'T';
  title: string;
  storyText: string;
  instructionText: string;
  animation: 'balance' | 'eyes' | 'face' | 'arms' | 'speech' | 'time';
  gradient: readonly [string, string, ...string[]];
}

interface StoryIntroScreenProps {
  route: {
    params: {
      scene: StoryScene;
      gameScreen: string;
      returnToStory?: boolean;
      nextSceneIndex?: number;
    };
  };
}

export const StoryIntroScreen: React.FC<StoryIntroScreenProps> = ({ route }) => {
  const navigation = useNavigation();
  const { scene, gameScreen, returnToStory, nextSceneIndex } = route.params;

  const [showInstructions, setShowInstructions] = useState(true); // Show instructions immediately
  const [hasSpokenInstructions, setHasSpokenInstructions] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(true); // Track if audio is playing
  const [audioComplete, setAudioComplete] = useState(false); // Track if all audio is complete

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const characterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Character animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(characterAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(characterAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Speak the story
    speakStory();

    return () => {
      CloudTTSService.stop();
    };
  }, []);

  const speakStory = async () => {
    if (!hasSpokenInstructions) {
      setIsAudioPlaying(true);

      // If coming from story mode, only read instructions
      // Otherwise, read both story text and instructions
      if (returnToStory) {
        // Story mode: Only read instructions
        await CloudTTSService.speakCharacter('narrator', scene.instructionText);
      } else {
        // Game hub: Read story text first, then instructions
        await CloudTTSService.speakCharacter('narrator', scene.storyText);
        await CloudTTSService.speakCharacter('narrator', scene.instructionText);
      }

      setHasSpokenInstructions(true);
      setIsAudioPlaying(false);
      setAudioComplete(true); // Mark that all audio is complete
    }
  };

  const speakInstructions = async () => {
    // Manual replay of instructions if user wants to hear again
    setIsAudioPlaying(true);
    await CloudTTSService.speakCharacter('narrator', scene.instructionText);
    setIsAudioPlaying(false);
  };

  const handleGoBack = () => {
    // Only allow going back if audio is complete
    if (!audioComplete) return;

    CloudTTSService.stop();
    navigation.goBack();
  };

  const handleContinue = () => {
    // Only allow continuing if audio is complete
    if (!audioComplete) return;

    CloudTTSService.stop();
    if (gameScreen) {
      // @ts-expect-error - Game screen params are correctly typed at runtime
      navigation.navigate(gameScreen as never, {
        returnToStory,
        nextSceneIndex,
      });
    } else {
      navigation.goBack();
    }
  };

  const renderCharacter = () => {
    const translateY = characterAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -15],
    });

    // Use 'happy' animation for Grandma
    const grandmaAnim = getSimpleGrandmaAnimation('happy');

    return (
      <Animated.View
        style={[
          styles.characterContainer,
          { transform: [{ translateY }] },
        ]}
      >
        <SimpleAnimatedCharacter
          images={grandmaAnim.images}
          animationSpeed={grandmaAnim.speed}
          loop={grandmaAnim.loop}
          autoPlay={true}
        />
      </Animated.View>
    );
  };

  return (
    <LinearGradient colors={scene.gradient} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Back Button */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[
              styles.backButton,
              !audioComplete && styles.backButtonDisabled,
            ]}
            onPress={handleGoBack}
            activeOpacity={audioComplete ? 0.7 : 1}
            disabled={!audioComplete}
          >
            <ArrowLeftIcon
              size={24}
              color={audioComplete ? Colors.neutral.white : 'rgba(255,255,255,0.3)'}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
            ]}
          >
            {/* Letter Badge */}
            <View style={styles.letterBadge}>
              <LinearGradient
                colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.2)']}
                style={styles.letterBadgeGradient}
              >
                <Text style={styles.letterText}>{scene.letter}</Text>
              </LinearGradient>
            </View>

            {/* Title */}
            <Text style={styles.title}>{scene.title}</Text>

            {/* Character/Animation Area */}
            <View style={styles.animationArea}>
              <View style={styles.stage}>
                <LinearGradient
                  colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
                  style={styles.stageGradient}
                >
                  {renderCharacter()}
                </LinearGradient>
              </View>
            </View>

            {/* Story Text */}
            <View style={styles.storyCard}>
              <LinearGradient
                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
                style={styles.storyCardGradient}
              >
                <Text style={styles.storyText}>{scene.storyText}</Text>

                {showInstructions && (
                  <View style={styles.instructionsSection}>
                    <View style={styles.divider} />
                    {audioComplete && (
                      <TouchableOpacity
                        style={styles.speakButton}
                        onPress={speakInstructions}
                        activeOpacity={0.7}
                      >
                        <PlayIcon size={16} color={Colors.book.samHero} />
                        <Text style={styles.speakButtonText}>
                          Replay Instructions
                        </Text>
                      </TouchableOpacity>
                    )}
                    {isAudioPlaying && (
                      <View style={styles.playingIndicator}>
                        <View style={styles.playingContent}>
                          <SpeakerIcon size={16} color={Colors.primary[700]} />
                          <Text style={styles.playingText}>Listening...</Text>
                        </View>
                      </View>
                    )}
                    <Text style={styles.instructionText}>{scene.instructionText}</Text>
                  </View>
                )}
              </LinearGradient>
            </View>

            {/* Continue Button */}
            {showInstructions && (
              <Animated.View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[
                    styles.continueButton,
                    !audioComplete && styles.continueButtonDisabled,
                  ]}
                  onPress={handleContinue}
                  activeOpacity={audioComplete ? 0.9 : 1}
                  disabled={!audioComplete}
                >
                  <LinearGradient
                    colors={
                      audioComplete
                        ? [Colors.book.samHero, Colors.accent.orange]
                        : ['rgba(100,100,100,0.5)', 'rgba(80,80,80,0.5)']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.continueButtonGradient}
                  >
                    {!audioComplete && (
                      <SpeakerIcon size={20} color="rgba(255,255,255,0.7)" />
                    )}
                    <Text
                      style={[
                        styles.continueButtonText,
                        !audioComplete && styles.continueButtonTextDisabled,
                      ]}
                    >
                      {audioComplete ? "LET'S PLAY!" : 'Please listen first...'}
                    </Text>
                    {audioComplete && (
                      <PlayIcon size={24} color={Colors.neutral.white} />
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            )}
          </Animated.View>
        </ScrollView>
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonDisabled: {
    backgroundColor: 'rgba(0,0,0,0.1)',
    opacity: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xl,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
  },
  letterBadge: {
    alignSelf: 'center',
    marginBottom: Spacing.sm,
  },
  letterBadgeGradient: {
    width: 70,
    height: 70,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.neutral.white,
    ...Shadows.xl,
  },
  letterText: {
    fontSize: Typography.fontSize['4xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  animationArea: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.base,
    marginTop: Spacing.xs,
  },
  stage: {
    width: SCREEN_WIDTH - 60,
    height: 180,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.lg,
  },
  stageGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.neutral.white,
  },
  characterContainer: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
    marginTop: Spacing.xs,
    ...Shadows.lg,
  },
  storyCardGradient: {
    padding: Spacing.base,
  },
  storyText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
    textAlign: 'center',
  },
  instructionsSection: {
    marginTop: Spacing.sm,
  },
  divider: {
    height: 2,
    backgroundColor: Colors.neutral[200],
    marginVertical: Spacing.sm,
  },
  speakButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.base,
    backgroundColor: Colors.book.samShirt,
    borderRadius: BorderRadius.lg,
    alignSelf: 'center',
    marginBottom: Spacing.sm,
  },
  speakButtonDisabled: {
    backgroundColor: 'rgba(200,200,200,0.5)',
    opacity: 0.6,
  },
  speakButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[800],
  },
  speakButtonTextDisabled: {
    color: 'rgba(100,100,100,0.7)',
  },
  playingIndicator: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderRadius: BorderRadius.lg,
    alignSelf: 'center',
    marginBottom: Spacing.sm,
    borderWidth: 2,
    borderColor: 'rgba(59,130,246,0.3)',
  },
  playingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  playingText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary[700],
  },
  instructionText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.primary[700],
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
    textAlign: 'center',
  },
  buttonContainer: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.base,
  },
  continueButton: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  continueButtonDisabled: {
    opacity: 0.6,
  },
  continueButtonGradient: {
    flexDirection: 'row',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  continueButtonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    letterSpacing: 1,
  },
  continueButtonTextDisabled: {
    fontSize: Typography.fontSize.base,
    color: 'rgba(255,255,255,0.7)',
  },
});
