import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { usePlayer } from '../context/PlayerContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, CheckIcon, CloseIcon, LightbulbIcon, SmileyIcon } from '../components/Icons';
import { CloudTTSService } from '../services/CloudTTSService';
import { handleEquipmentUnlock, handleCertificateNavigation } from '../utils/equipment-unlock-helper';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Face image assets - b = bad (stroke), g = good (normal)
const FACE_IMAGES = {
  bad: [
    require('../../assets/face-game/b1.png'),
    require('../../assets/face-game/b2.png'),
    require('../../assets/face-game/b3.png'),
    require('../../assets/face-game/b4.png'),
  ],
  good: [
    require('../../assets/face-game/g1.png'),
    require('../../assets/face-game/g2.png'),
    require('../../assets/face-game/g3.png'),
    require('../../assets/face-game/g4.png'),
  ],
};

interface FaceOption {
  id: number;
  image: any;
  label: string;
  isDrooping: boolean;
}

interface FaceRound {
  question: string;
  options: FaceOption[];
  correctId: number;
}

// Game rounds with normal vs drooping faces
const TOTAL_ROUNDS = 8;

interface FaceDetectiveGameProps {
  route?: {
    params?: {
      returnToStory?: boolean;
      nextSceneIndex?: number;
    };
  };
}

export const FaceDetectiveGame: React.FC<FaceDetectiveGameProps> = ({ route }) => {
  const navigation = useNavigation();
  const { profile, completeGame } = usePlayer();
  const { returnToStory, nextSceneIndex } = route?.params || {};

  const [currentRound, setCurrentRound] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState<FaceRound | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime] = useState(Date.now());

  // Track used faces and last category to ensure no consecutive same-category faces
  const [usedBadFaces, setUsedBadFaces] = useState<number[]>([]);
  const [usedGoodFaces, setUsedGoodFaces] = useState<number[]>([]);
  const [lastCategory, setLastCategory] = useState<'bad' | 'good' | null>(null);

  useEffect(() => {
    if (currentRound === 0) {
      CloudTTSService.speakCharacter(
        'grandma',
        'Look at my face carefully! Can you spot which face shows drooping? A droopy or uneven face is a sign of stroke!'
      );
    }

    generateRound();
  }, [currentRound]);

  const getUnusedFaceIndex = (category: 'bad' | 'good', usedIndices: number[]): number => {
    const totalFaces = FACE_IMAGES[category].length;
    const availableIndices = Array.from({ length: totalFaces }, (_, i) => i)
      .filter(i => !usedIndices.includes(i));

    // If all faces have been used, reset the pool
    if (availableIndices.length === 0) {
      return Math.floor(Math.random() * totalFaces);
    }

    // Return a random unused face
    return availableIndices[Math.floor(Math.random() * availableIndices.length)];
  };

  const generateRound = () => {
    // Determine which category should be the "bad" face this round
    // Ensure we don't show the same category consecutively
    let badFaceCategory: 'bad' | 'good';
    let goodFaceCategory: 'bad' | 'good';

    // Always use 'bad' images for drooping faces, 'good' for normal
    // But alternate which side they appear on
    badFaceCategory = 'bad';
    goodFaceCategory = 'good';

    // Get unused face indices
    const badFaceIndex = getUnusedFaceIndex('bad', usedBadFaces);
    const goodFaceIndex = getUnusedFaceIndex('good', usedGoodFaces);

    // Update used faces
    setUsedBadFaces(prev => [...prev, badFaceIndex]);
    setUsedGoodFaces(prev => [...prev, goodFaceIndex]);

    // Randomly decide which side has the drooping face
    const droopingIsLeft = Math.random() < 0.5;

    const round: FaceRound = {
      question: 'Which face shows drooping or looks uneven?',
      options: [
        {
          id: 0,
          image: droopingIsLeft ? FACE_IMAGES.bad[badFaceIndex] : FACE_IMAGES.good[goodFaceIndex],
          label: droopingIsLeft ? 'Face A (Drooping)' : 'Face A (Normal)',
          isDrooping: droopingIsLeft,
        },
        {
          id: 1,
          image: droopingIsLeft ? FACE_IMAGES.good[goodFaceIndex] : FACE_IMAGES.bad[badFaceIndex],
          label: droopingIsLeft ? 'Face B (Normal)' : 'Face B (Drooping)',
          isDrooping: !droopingIsLeft,
        },
      ],
      correctId: droopingIsLeft ? 0 : 1,
    };

    setCurrentQuestion(round);
    setSelectedId(null);
    setShowFeedback(false);
  };

  const handleFaceSelect = async (option: FaceOption) => {
    if (showFeedback || !gameActive) return;

    setSelectedId(option.id);
    setShowFeedback(true);

    if (option.isDrooping) {
      // Correct answer
      setIsCorrect(true);
      setCorrectAnswers(prev => prev + 1);
      setScore(prev => prev + 100);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await CloudTTSService.speakCharacter('sam', 'Correct! That face shows drooping - a stroke warning sign!');

      setTimeout(() => {
        if (currentRound < TOTAL_ROUNDS - 1) {
          setCurrentRound(prev => prev + 1);
        } else {
          finishGame(true);
        }
      }, 500);
    } else {
      // Wrong answer
      setIsCorrect(false);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      // Wait for audio to complete before allowing retry
      await CloudTTSService.speakCharacter('grandma', 'Not quite! Look more carefully at the faces. Try again!');

      setShowFeedback(false);
      setSelectedId(null);
    }
  };

  const finishGame = async (success: boolean) => {
    setGameActive(false);

    const timeTaken = Date.now() - startTime;

    if (success) {
      await CloudTTSService.speakCharacter(
        'grandma',
        'Excellent work! You can spot face drooping now! Remember, if someone\'s face looks uneven or droopy on one side, call 911 right away!'
      );

      const result = {
        gameType: 'face_detective' as const,
        score,
        correctAnswers: correctAnswers,
        totalQuestions: TOTAL_ROUNDS,
        pointsEarned: score,
        timeTaken,
        badgesEarned: correctAnswers === TOTAL_ROUNDS ? ['face_detective'] : [],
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
    }
  };

  const handleGoBack = () => {
    CloudTTSService.stop();
    setGameActive(false);
    navigation.goBack();
  };

  const progressPercent = ((currentRound + 1) / TOTAL_ROUNDS) * 100;

  if (!currentQuestion) {
    return null;
  }

  return (
    <LinearGradient colors={Colors.gradients.forest} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Face Detective</Text>
            <Text style={styles.headerSubtitle}>Spot the drooping face!</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Round</Text>
            <Text style={styles.statValue}>
              {currentRound + 1}/{TOTAL_ROUNDS}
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
          <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
        </View>

        {/* Game Area */}
        <View style={styles.gameArea}>
          {/* Instructions */}
          <Text style={styles.instructionText}>
            {currentQuestion.question}
          </Text>

          {/* Face Options - Side by Side */}
          <View style={styles.facesContainer}>
            {currentQuestion.options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.faceCard,
                  selectedId === option.id && isCorrect && styles.faceCardCorrect,
                  selectedId === option.id && !isCorrect && styles.faceCardWrong,
                ]}
                onPress={() => handleFaceSelect(option)}
                disabled={showFeedback}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={
                    selectedId === option.id && isCorrect
                      ? ['rgba(34,197,94,0.95)', 'rgba(22,163,74,0.95)']
                      : selectedId === option.id && !isCorrect
                      ? ['rgba(239,68,68,0.95)', 'rgba(220,38,38,0.95)']
                      : ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']
                  }
                  style={styles.faceCardGradient}
                >
                  <View style={styles.characterContainer}>
                    <Image
                      source={option.image}
                      style={styles.faceImage}
                      resizeMode="contain"
                    />
                  </View>

                  <View style={styles.faceLabel}>
                    <Text style={styles.faceLabelText}>
                      {option.id === 0 ? 'Face A' : 'Face B'}
                    </Text>
                  </View>

                  {selectedId === option.id && isCorrect && (
                    <View style={styles.feedbackBadge}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <CheckIcon size={20} color={Colors.neutral.white} />
                        <Text style={styles.feedbackText}>Correct!</Text>
                      </View>
                    </View>
                  )}

                  {selectedId === option.id && !isCorrect && (
                    <View style={styles.feedbackBadge}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <CloseIcon size={20} color={Colors.neutral.white} />
                        <Text style={styles.feedbackText}>Try Again</Text>
                      </View>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          {/* Educational Hint */}
          <View style={styles.hintContainer}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <LightbulbIcon size={20} color={Colors.neutral.white} />
              <Text style={[styles.hintText, { flex: 1 }]}>
                Look for uneven or droopy features on one side of the face
              </Text>
            </View>
          </View>
        </View>

        {/* Educational Message */}
        <View style={styles.educationalBanner}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <SmileyIcon size={20} color={Colors.neutral.white} />
            <Text style={[styles.educationalText, { flex: 1 }]}>
              Face drooping on one side is a major stroke warning sign - Call 911!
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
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
  gameArea: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
  },
  instructionText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  facesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  faceCard: {
    flex: 1,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.xl,
  },
  faceCardCorrect: {
    borderWidth: 4,
    borderColor: Colors.success,
  },
  faceCardWrong: {
    borderWidth: 4,
    borderColor: Colors.error,
  },
  faceCardGradient: {
    padding: Spacing.md,
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 240,
  },
  characterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.sm,
    flex: 1,
  },
  faceImage: {
    width: 160,
    height: 160,
  },
  faceLabel: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
  },
  faceLabelText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
  feedbackBadge: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.xs,
  },
  feedbackText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
  hintContainer: {
    backgroundColor: 'rgba(59,130,246,0.3)',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(59,130,246,0.5)',
  },
  hintText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    lineHeight: 20,
  },
  educationalBanner: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  educationalText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    lineHeight: 20,
  },
});
