import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { CloudTTSService } from '../services/CloudTTSService';
import { PlayIcon, ArrowRightIcon, BookIcon, UserIcon } from '../components/Icons';
import { SimpleAnimatedCharacter } from '../components/SimpleAnimatedCharacter';
import {
  getSimpleGrandmaAnimation,
  getSimpleSamAnimation,
  GrandmaAnimation,
  SamAnimation
} from '../utils/spriteConfigs';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface StoryScene {
  id: number;
  background: string;
  character?: 'grandma' | 'sam' | 'both';
  speaker: 'grandma' | 'sam' | 'narrator';
  dialogue: string;
  animation?: 'walk' | 'talk' | 'worried' | 'happy' | 'dizzy';
  minigame?: {
    type: 'balance' | 'eyes' | 'face' | 'arms' | 'speech' | 'time';
    screen: string;
    letter: string;
  };
  choices?: {
    text: string;
    nextScene: number;
    correct?: boolean;
  }[];
}

// RPG Story Script
const STORY_SCRIPT: StoryScene[] = [
  {
    id: 0,
    background: 'house_exterior',
    character: 'sam',
    speaker: 'narrator',
    dialogue: "It's a beautiful Saturday morning! Sam is excited to visit Grandma for breakfast.",
    animation: 'happy',
  },
  {
    id: 1,
    background: 'house_exterior',
    character: 'sam',
    speaker: 'sam',
    dialogue: "I can't wait to see Grandma! She makes the best pancakes!",
    animation: 'talk',
  },
  {
    id: 2,
    background: 'living_room',
    character: 'both',
    speaker: 'grandma',
    dialogue: "Good morning, sweetheart! Come in, come in!",
    animation: 'happy',
  },
  {
    id: 3,
    background: 'living_room',
    character: 'grandma',
    speaker: 'narrator',
    dialogue: "Suddenly, Grandma starts to look dizzy... She's having trouble standing straight!",
    animation: 'dizzy',
  },
  {
    id: 4,
    background: 'living_room',
    character: 'sam',
    speaker: 'sam',
    dialogue: "Grandma, are you okay? You're wobbling!",
    animation: 'worried',
  },
  {
    id: 5,
    background: 'living_room',
    character: 'grandma',
    speaker: 'narrator',
    dialogue: "This could be a stroke symptom! Sam remembered learning about BE FAST. The first sign is 'B' for BALANCE.",
    animation: 'dizzy',
    minigame: {
      type: 'balance',
      screen: 'BalanceChallenge',
      letter: 'B',
    },
  },
  {
    id: 6,
    background: 'living_room',
    character: 'grandma',
    speaker: 'sam',
    dialogue: "Grandma, can you see me clearly? Let me check your vision.",
    animation: 'worried',
  },
  {
    id: 7,
    background: 'living_room',
    character: 'grandma',
    speaker: 'grandma',
    dialogue: "Everything looks... blurry... I'm seeing double...",
    animation: 'dizzy',
    minigame: {
      type: 'eyes',
      screen: 'EyesChallenge',
      letter: 'E',
    },
  },
  {
    id: 8,
    background: 'living_room',
    character: 'grandma',
    speaker: 'sam',
    dialogue: "Grandma, can you smile for me?",
    animation: 'worried',
  },
  {
    id: 9,
    background: 'living_room',
    character: 'grandma',
    speaker: 'narrator',
    dialogue: "Oh no! One side of Grandma's face is drooping. That's the 'F' in BE FAST - Face drooping!",
    animation: 'dizzy',
    minigame: {
      type: 'face',
      screen: 'FaceDetective',
      letter: 'F',
    },
  },
  {
    id: 10,
    background: 'living_room',
    character: 'grandma',
    speaker: 'sam',
    dialogue: "Grandma, can you raise both arms for me?",
    animation: 'worried',
  },
  {
    id: 11,
    background: 'living_room',
    character: 'grandma',
    speaker: 'grandma',
    dialogue: "I'm trying... but one arm feels so weak... I can't hold anything...",
    animation: 'dizzy',
    minigame: {
      type: 'arms',
      screen: 'ArmsChallenge',
      letter: 'A',
    },
  },
  {
    id: 12,
    background: 'living_room',
    character: 'grandma',
    speaker: 'sam',
    dialogue: "Grandma, can you tell me your name and address?",
    animation: 'worried',
  },
  {
    id: 13,
    background: 'living_room',
    character: 'grandma',
    speaker: 'grandma',
    dialogue: "My name ish... ish... I cahhn't shpeak clearly...",
    animation: 'dizzy',
    minigame: {
      type: 'speech',
      screen: 'SpeechChallenge',
      letter: 'S',
    },
  },
  {
    id: 14,
    background: 'living_room',
    character: 'sam',
    speaker: 'narrator',
    dialogue: "Sam knows these are all stroke symptoms. It's TIME to call 911! Every second counts!",
    animation: 'worried',
  },
  {
    id: 15,
    background: 'kitchen',
    character: 'sam',
    speaker: 'sam',
    dialogue: "I need to find the phone and call 911 right away!",
    animation: 'worried',
    minigame: {
      type: 'time',
      screen: 'FindThePhone',
      letter: 'T',
    },
  },
  {
    id: 16,
    background: 'hospital',
    character: 'both',
    speaker: 'narrator',
    dialogue: "Thanks to Sam's quick thinking and knowledge of BE FAST, Grandma got help in time!",
    animation: 'happy',
  },
  {
    id: 17,
    background: 'hospital',
    character: 'grandma',
    speaker: 'grandma',
    dialogue: "Thank you, Sam! You saved my life by knowing the BE FAST signs!",
    animation: 'happy',
  },
  {
    id: 18,
    background: 'hospital',
    character: 'sam',
    speaker: 'sam',
    dialogue: "I'm so glad you're okay, Grandma! Everyone should know BE FAST!",
    animation: 'happy',
  },
  {
    id: 19,
    background: 'certificate',
    character: 'sam',
    speaker: 'narrator',
    dialogue: "Congratulations! You are now a certified Stroke Superhero!",
    animation: 'happy',
  },
];

interface RPGStoryModeProps {
  route?: {
    params?: {
      resumeFromScene?: number;
    };
  };
}

export const RPGStoryMode: React.FC<RPGStoryModeProps> = ({ route }) => {
  const navigation = useNavigation();
  const initialScene = route?.params?.resumeFromScene ?? 0;
  const [currentSceneIndex, setCurrentSceneIndex] = useState(initialScene);
  const [isDialogueComplete, setIsDialogueComplete] = useState(false);
  const [showChoices, setShowChoices] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const characterAnim = useRef(new Animated.Value(0)).current;
  const dialogueAnim = useRef(new Animated.Value(0)).current;

  const currentScene = STORY_SCRIPT[currentSceneIndex];

  // Cloud TTS is initialized in App.tsx

  // Handle returning from mini-games with resumeFromScene param
  useEffect(() => {
    if (route?.params?.resumeFromScene !== undefined &&
        route.params.resumeFromScene !== currentSceneIndex) {
      // Reset animations
      fadeAnim.setValue(0);
      characterAnim.setValue(0);
      dialogueAnim.setValue(0);

      // Update to the new scene
      setCurrentSceneIndex(route.params.resumeFromScene);
    }
  }, [route?.params?.resumeFromScene]);

  useEffect(() => {
    playScene();
  }, [currentSceneIndex]);

  const playScene = async () => {
    setIsDialogueComplete(false);
    setShowChoices(false);

    // Fade in scene
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(characterAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Speak dialogue with character voice
    await CloudTTSService.speakCharacter(
      currentScene.speaker,
      currentScene.dialogue
    );

    // Show continue button or choices
    Animated.timing(dialogueAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    setIsDialogueComplete(true);

    if (currentScene.choices) {
      setShowChoices(true);
    }
  };

  const handleContinue = () => {
    if (currentScene.minigame) {
      // Launch mini-game
      // @ts-expect-error - Navigation params are correctly typed at runtime
      navigation.navigate('StoryIntro', {
        scene: {
          letter: currentScene.minigame.letter,
          title: `${currentScene.minigame.letter} - ${currentScene.minigame.type.toUpperCase()}`,
          storyText: currentScene.dialogue,
          instructionText: 'Complete this challenge to continue the story!',
          animation: currentScene.minigame.type,
          gradient: Colors.gradients.warm,
        },
        gameScreen: currentScene.minigame.screen,
        returnToStory: true,
        nextSceneIndex: currentSceneIndex + 1,
      });
    } else if (currentSceneIndex < STORY_SCRIPT.length - 1) {
      // Reset animations
      fadeAnim.setValue(0);
      characterAnim.setValue(0);
      dialogueAnim.setValue(0);

      // Go to next scene
      setCurrentSceneIndex(currentSceneIndex + 1);
    } else {
      // Story complete - show certificate
      navigation.navigate('Certificate' as never);
    }
  };

  const handleChoice = (nextScene: number, isCorrect?: boolean) => {
    if (isCorrect !== undefined) {
      if (isCorrect) {
        CloudTTSService.speakSuccess("That's right!");
      } else {
        CloudTTSService.speakEncouragement("Not quite, but good try!");
      }
    }

    setTimeout(() => {
      fadeAnim.setValue(0);
      characterAnim.setValue(0);
      dialogueAnim.setValue(0);
      setCurrentSceneIndex(nextScene);
    }, 1000);
  };

  const getBackgroundGradient = () => {
    switch (currentScene.background) {
      case 'house_exterior':
        return Colors.gradients.mint;
      case 'living_room':
        return Colors.gradients.warm;
      case 'kitchen':
        return Colors.gradients.sunset;
      case 'hospital':
        return Colors.gradients.ocean;
      case 'certificate':
        return Colors.gradients.hero;
      default:
        return Colors.gradients.primary;
    }
  };

  const renderCharacter = () => {
    if (!currentScene.character) return null;

    const scale = characterAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.8, 1],
    });

    // Map scene animation to sprite animation types
    const getGrandmaAnimation = (): GrandmaAnimation => {
      switch (currentScene.animation) {
        case 'happy': return 'happy';
        case 'worried': return 'worried';
        case 'dizzy': return 'dizzy';
        case 'talk': return 'talk';
        default: return 'idle';
      }
    };

    const getSamAnimation = (): SamAnimation => {
      switch (currentScene.animation) {
        case 'happy': return 'happy';
        case 'worried': return 'worried';
        case 'talk': return 'talk';
        default: return 'idle';
      }
    };

    const grandmaAnim = getSimpleGrandmaAnimation(getGrandmaAnimation());
    const samAnim = getSimpleSamAnimation(getSamAnimation());

    // Use smaller size when both characters are shown
    const characterStyle = currentScene.character === 'both'
      ? styles.characterImageBoth
      : styles.characterImage;

    return (
      <Animated.View
        style={[
          styles.characterContainer,
          {
            transform: [{ scale }],
            opacity: fadeAnim,
          },
        ]}
      >
        {currentScene.character === 'grandma' || currentScene.character === 'both' ? (
          <SimpleAnimatedCharacter
            images={grandmaAnim.images}
            animationSpeed={grandmaAnim.speed}
            loop={grandmaAnim.loop}
            autoPlay={true}
            style={characterStyle}
          />
        ) : null}
        {currentScene.character === 'sam' || currentScene.character === 'both' ? (
          <SimpleAnimatedCharacter
            images={samAnim.images}
            animationSpeed={samAnim.speed}
            loop={samAnim.loop}
            autoPlay={true}
            style={characterStyle}
          />
        ) : null}
      </Animated.View>
    );
  };

  return (
    <LinearGradient colors={getBackgroundGradient()} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Scene Display */}
        <View style={styles.sceneArea}>
          {renderCharacter()}
        </View>

        {/* Dialogue Box */}
        <Animated.View
          style={[
            styles.dialogueBox,
            { opacity: fadeAnim },
          ]}
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.85)', 'rgba(0,0,0,0.75)']}
            style={styles.dialogueGradient}
          >
            {/* Speaker Name */}
            <View style={styles.speakerBadge}>
              <View style={styles.speakerContent}>
                {currentScene.speaker === 'narrator' ? (
                  <>
                    <BookIcon size={16} color={Colors.neutral.white} />
                    <Text style={styles.speakerName}>Narrator</Text>
                  </>
                ) : currentScene.speaker === 'sam' ? (
                  <>
                    <UserIcon size={16} color={Colors.neutral.white} />
                    <Text style={styles.speakerName}>Sam</Text>
                  </>
                ) : (
                  <>
                    <UserIcon size={16} color={Colors.neutral.white} />
                    <Text style={styles.speakerName}>Grandma</Text>
                  </>
                )}
              </View>
            </View>

            {/* Dialogue Text */}
            <Text style={styles.dialogueText}>{currentScene.dialogue}</Text>

            {/* Continue Button or Choices */}
            {isDialogueComplete && !showChoices && (
              <Animated.View style={[styles.continueButton, { opacity: dialogueAnim }]}>
                <TouchableOpacity onPress={handleContinue} style={styles.continueTouch}>
                  <Text style={styles.continueText}>
                    {currentScene.minigame ? 'Play Mini-Game' : 'Continue'}
                  </Text>
                  <ArrowRightIcon size={20} color={Colors.neutral.white} />
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* Choice Buttons */}
            {showChoices && currentScene.choices && (
              <Animated.View style={[styles.choicesContainer, { opacity: dialogueAnim }]}>
                {currentScene.choices.map((choice, index) => (
                  <TouchableOpacity
                    key={`choice-${index}-${choice.text}`}
                    style={styles.choiceButton}
                    onPress={() => handleChoice(choice.nextScene, choice.correct)}
                  >
                    <Text style={styles.choiceText}>{choice.text}</Text>
                  </TouchableOpacity>
                ))}
              </Animated.View>
            )}
          </LinearGradient>
        </Animated.View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((currentSceneIndex + 1) / STORY_SCRIPT.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            Scene {currentSceneIndex + 1} / {STORY_SCRIPT.length}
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
  sceneArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  characterContainer: {
    flexDirection: 'row',
    gap: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
  },
  characterImage: {
    width: 280,
    height: 280,
  },
  characterImageBoth: {
    width: 160,
    height: 160,
  },
  dialogueBox: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  dialogueGradient: {
    padding: Spacing.lg,
    minHeight: 150,
  },
  speakerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.book.samHero,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
  },
  speakerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  speakerName: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    letterSpacing: 1,
  },
  dialogueText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.lg,
    marginBottom: Spacing.base,
  },
  continueButton: {
    marginTop: Spacing.md,
  },
  continueTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.book.samHero,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  continueText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  choicesContainer: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  choiceButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.accent.yellow,
  },
  choiceText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
  progressContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.base,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent.yellow,
    borderRadius: BorderRadius.full,
  },
  progressText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    opacity: 0.8,
  },
});
