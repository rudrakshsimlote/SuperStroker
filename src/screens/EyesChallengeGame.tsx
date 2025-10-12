import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  PanResponder,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import ConfettiCannon from 'react-native-confetti-cannon';
import { usePlayer } from '../context/PlayerContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, WarningIcon, CheckIcon, TargetIcon, SmileyIcon, PartyIcon, UserIcon, RocketIcon } from '../components/Icons';
import { handleEquipmentUnlock, handleCertificateNavigation } from '../utils/equipment-unlock-helper';
import { CloudTTSService } from '../services/CloudTTSService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ClutterItem {
  id: number;
  emoji: string;
  name: string;
  position: { x: number; y: number };
  removed: boolean;
}

const CLUTTER_TYPES = [
  { emoji: '👟', name: 'shoe' },
  { emoji: '🎾', name: 'ball' },
  { emoji: '📚', name: 'books' },
  { emoji: '🧸', name: 'toy' },
  { emoji: '📦', name: 'box' },
  { emoji: '🎒', name: 'backpack' },
  { emoji: '🧦', name: 'sock' },
  { emoji: '🎮', name: 'controller' },
  { emoji: '🪴', name: 'plant' },
  { emoji: '🛹', name: 'skateboard' },
  { emoji: '👕', name: 'shirt' },
  { emoji: '🧢', name: 'cap' },
];

const TOTAL_CLUTTER_ITEMS = 12;
const TRASH_CAN_SIZE = 100;
const ITEM_SIZE = 60;

interface EyesChallengeGameProps {
  route?: {
    params?: {
      returnToStory?: boolean;
      nextSceneIndex?: number;
    };
  };
}

export const EyesChallengeGame: React.FC<EyesChallengeGameProps> = ({ route }) => {
  const navigation = useNavigation();
  const { profile, completeGame } = usePlayer();
  const { returnToStory, nextSceneIndex } = route?.params || {};

  const [clutterItems, setClutterItems] = useState<ClutterItem[]>([]);
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(returnToStory ? true : false);
  const [startTime] = useState(Date.now());
  const [showSuccess, setShowSuccess] = useState(false);
  const [showInstructions, setShowInstructions] = useState(returnToStory ? false : true);
  const [showConfetti, setShowConfetti] = useState(false);

  // Animation values for success screen
  const successScaleAnim = useRef(new Animated.Value(0)).current;
  const successGlowAnim = useRef(new Animated.Value(0)).current;

  // Derive items removed from score (100 points per item)
  const itemsRemoved = score / 100;

  // Trash can position (bottom right of game area, not full screen)
  const trashCanPos = { x: SCREEN_WIDTH - 150, y: 400 };

  useEffect(() => {
    generateClutter();

    // If coming from story mode, start narration immediately
    if (returnToStory) {
      CloudTTSService.speakCharacter(
        'grandma',
        'Oh no! Look at all this clutter on the floor! I could trip and fall! Can you help me clear everything by dragging it to the trash can?'
      );
    }

    return () => {
      CloudTTSService.stop();
    };
  }, []);

  const startGame = async () => {
    setShowInstructions(false);
    setGameActive(true);

    await CloudTTSService.speakCharacter(
      'grandma',
      'Oh no! Look at all this clutter on the floor! I could trip and fall! Can you help me clear everything by dragging it to the trash can?'
    );
  };

  const generateClutter = () => {
    const items: ClutterItem[] = [];
    const shuffledTypes = [...CLUTTER_TYPES].sort(() => Math.random() - 0.5);

    for (let i = 0; i < TOTAL_CLUTTER_ITEMS; i++) {
      const clutterType = shuffledTypes[i % shuffledTypes.length];

      // Position items in hallway area, avoiding trash can position
      let x, y;
      do {
        x = Math.random() * (SCREEN_WIDTH - 120) + 20;
        y = Math.random() * 350 + 100; // Keep within visible game area
      } while (
        // Avoid trash can area (bottom right)
        Math.abs(x - trashCanPos.x) < 120 &&
        Math.abs(y - trashCanPos.y) < 120
      );

      items.push({
        id: i,
        emoji: clutterType.emoji,
        name: clutterType.name,
        position: { x, y },
        removed: false,
      });
    }

    setClutterItems(items);
  };

  const checkTrashCollision = (x: number, y: number): boolean => {
    const distance = Math.sqrt(
      Math.pow(x - trashCanPos.x, 2) + Math.pow(y - trashCanPos.y, 2)
    );
    return distance < TRASH_CAN_SIZE;
  };

  useEffect(() => {
    const itemsRemoved = score / 100;
    if (itemsRemoved === TOTAL_CLUTTER_ITEMS && gameActive) {
      finishGame(true);
    }
  }, [score, gameActive]);

  const finishGame = async (success: boolean) => {
    setGameActive(false);
    setShowSuccess(true);

    // Trigger success animations
    Animated.sequence([
      Animated.spring(successScaleAnim, {
        toValue: 1,
        tension: 10,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(successGlowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(successGlowAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();

    // Show confetti
    setTimeout(() => setShowConfetti(true), 300);

    const timeTaken = Date.now() - startTime;

    if (success) {
      await CloudTTSService.speakCharacter(
        'grandma',
        'Perfect! The hallway is clear now! You helped prevent a dangerous fall! Remember - keeping floors clear of clutter is so important for safety. And if someone has vision problems like blurred or double vision from a stroke, they\'re even more likely to trip and fall. Always keep walkways clear and watch for stroke signs!'
      );

      const result = {
        gameType: 'eyes_challenge' as const,
        score,
        correctAnswers: itemsRemoved,
        totalQuestions: TOTAL_CLUTTER_ITEMS,
        pointsEarned: score,
        timeTaken,
        badgesEarned: timeTaken < 30000 ? ['quick_cleaner'] : [],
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
    setGameActive(false);
    CloudTTSService.stop();
    navigation.goBack();
  };

  const progressPercent = (itemsRemoved / TOTAL_CLUTTER_ITEMS) * 100;

  return (
    <LinearGradient colors={Colors.gradients.ocean} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Prevent Falls!</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={styles.headerSubtitle}>Clear clutter to prevent tripping</Text>
              <WarningIcon size={16} color="rgba(255,255,255,0.9)" />
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Cleared</Text>
            <Text style={styles.statValue}>
              {itemsRemoved}/{TOTAL_CLUTTER_ITEMS}
            </Text>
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

        {/* Game Area - Hallway */}
        <View style={styles.hallwayContainer}>
          <LinearGradient
            colors={['#D4A574', '#C9A06E']}
            style={styles.hallwayGradient}
          >
            {/* Hallway Floor Pattern */}
            <View style={styles.hallwayFloor}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <WarningIcon size={24} color={Colors.neutral[800]} />
                <Text style={styles.hallwayText}>CLUTTERED HALLWAY</Text>
                <WarningIcon size={24} color={Colors.neutral[800]} />
              </View>
              <Text style={styles.warningText}>
                FALL HAZARD! Drag clutter to trash! 👇🗑️
              </Text>
            </View>

            {/* Clutter Items */}
            {clutterItems.map((item) =>
              !item.removed ? (
                <DraggableClutterItem
                  key={item.id}
                  item={item}
                  onRemove={(itemId) => {
                    setClutterItems((prev) =>
                      prev.map((i) =>
                        i.id === itemId ? { ...i, removed: true } : i
                      )
                    );
                    setScore((prev) => {
                      const newScore = prev + 100;
                      const newCount = newScore / 100;
                      console.log('Items removed:', newCount, 'Score:', newScore);
                      return newScore;
                    });
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

                    // Vary audio feedback to reinforce fall prevention message
                    const messages = [
                      'Safer now!',
                      'Good job clearing that!',
                      'Less tripping hazards!',
                      'Keep clearing!',
                    ];
                    const message = messages[Math.floor(Math.random() * messages.length)];
                    CloudTTSService.speakCharacter('sam', message);
                  }}
                  checkTrashCollision={checkTrashCollision}
                />
              ) : null
            )}

            {/* Trash Can */}
            <View
              style={[
                styles.trashCan,
                { left: trashCanPos.x, top: trashCanPos.y },
              ]}
            >
              <LinearGradient
                colors={['#4A5568', '#2D3748']}
                style={styles.trashCanGradient}
              >
                <Text style={styles.trashCanIcon}>🗑️</Text>
                <Text style={styles.trashCanText}>TRASH</Text>
              </LinearGradient>
            </View>

            {/* Success Overlay */}
            {showSuccess && (
              <View style={styles.successOverlay}>
                {showConfetti && (
                  <ConfettiCannon
                    count={150}
                    origin={{ x: SCREEN_WIDTH / 2, y: -10 }}
                    autoStart={true}
                    fadeOut={true}
                  />
                )}
                <Animated.View
                  style={[
                    styles.successCard,
                    {
                      transform: [{ scale: successScaleAnim }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={['rgba(34,197,94,0.98)', 'rgba(22,163,74,0.98)']}
                    style={styles.successGradient}
                  >
                    {/* Animated glow ring */}
                    <Animated.View
                      style={[
                        styles.successGlowRing,
                        {
                          opacity: successGlowAnim,
                          transform: [
                            {
                              scale: successGlowAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [1, 1.15],
                              }),
                            },
                          ],
                        },
                      ]}
                    />

                    {/* Success Icon */}
                    <View style={styles.successIconContainer}>
                      <CheckIcon size={64} color={Colors.neutral.white} />
                    </View>

                    {/* Title */}
                    <Text style={styles.successTitle}>Fall Prevented!</Text>

                    {/* Subtitle */}
                    <Text style={styles.successSubtitle}>
                      Hallway Clear!
                    </Text>

                    {/* Info Card */}
                    <View style={styles.successInfoCard}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                        <TargetIcon size={20} color={Colors.neutral.white} />
                        <Text style={styles.successInfoText}>
                          All {TOTAL_CLUTTER_ITEMS} hazards removed!
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                        <CheckIcon size={20} color={Colors.neutral.white} />
                        <Text style={styles.successInfoText}>
                          No more tripping dangers!
                        </Text>
                      </View>
                    </View>

                    {/* Message */}
                    <Text style={styles.successMessage}>
                      You kept Grandma safe by clearing the clutter! Remember: Vision problems from stroke make falls even more dangerous.
                    </Text>

                    {/* Continue Button */}
                    <TouchableOpacity
                      style={styles.successContinueButton}
                      onPress={() => {
                        // This will be handled by the automatic navigation
                      }}
                      activeOpacity={0.9}
                    >
                      <LinearGradient
                        colors={['#FFD93D', '#FFA500']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.successContinueGradient}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={styles.successContinueText}>CONTINUE</Text>
                          <PartyIcon size={24} color={Colors.neutral[800]} />
                        </View>
                      </LinearGradient>
                    </TouchableOpacity>
                  </LinearGradient>
                </Animated.View>
              </View>
            )}
          </LinearGradient>
        </View>

        {/* Educational Message */}
        <View style={styles.educationalBanner}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <WarningIcon size={20} color={Colors.neutral.white} />
            <Text style={[styles.educationalText, { flex: 1 }]}>
              CLUTTERED FLOORS ARE A MAJOR FALL RISK! Keep walkways clear! Vision problems from stroke make falls even more likely!
            </Text>
          </View>
        </View>

        {/* Instructions Overlay */}
        {showInstructions && (
          <View style={styles.instructionsOverlay}>
            <View style={styles.instructionsCard}>
              <LinearGradient
                colors={['#2563EB', '#1E40AF']}
                style={styles.instructionsGradient}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: Spacing.lg }}>
                  <Text style={styles.instructionsTitle}>E is for EYES</Text>
                </View>

                <ScrollView style={styles.instructionsScroll} showsVerticalScrollIndicator={false}>
                  <View style={styles.instructionsContent}>
                    <Text style={styles.instructionsHeading}>
                      Why This Game?
                    </Text>
                    <Text style={styles.instructionsText}>
                      When someone has a stroke, they might experience:
                    </Text>
                    <Text style={styles.instructionsBullet}>
                      • Blurred or double vision
                    </Text>
                    <Text style={styles.instructionsBullet}>
                      • Sudden vision loss in one or both eyes
                    </Text>
                    <Text style={styles.instructionsBullet}>
                      • Trouble seeing clearly
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.instructionsHeading}>
                      The Danger:
                    </Text>
                    <Text style={styles.instructionsText}>
                      Vision problems make it MUCH easier to trip and fall! Cluttered hallways and floors create dangerous tripping hazards, especially for someone with vision problems.
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.instructionsHeading}>
                      Your Mission:
                    </Text>
                    <Text style={styles.instructionsText}>
                      <Text style={styles.instructionsBold}>Drag all the clutter</Text> off the floor and into the trash can to prevent falls!
                    </Text>
                    <Text style={styles.instructionsText}>
                      <Text style={styles.instructionsBold}>Tap and drag</Text> each item and drop in the trash can 🗑️
                    </Text>
                  </View>
                </ScrollView>

                <TouchableOpacity
                  style={styles.startButton}
                  onPress={startGame}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.startButtonText}>Start Clearing!</Text>
                    <RocketIcon size={20} color={Colors.neutral[800]} />
                  </View>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
};

// Draggable Clutter Item Component
const DraggableClutterItem: React.FC<{
  item: ClutterItem;
  onRemove: (id: number) => void;
  checkTrashCollision: (x: number, y: number) => boolean;
}> = ({ item, onRemove, checkTrashCollision }) => {
  const pan = useRef(new Animated.ValueXY({ x: item.position.x, y: item.position.y })).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [isDragging, setIsDragging] = useState(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsDragging(true);
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({ x: 0, y: 0 });

        // Scale up when grabbed
        Animated.spring(scale, {
          toValue: 1.2,
          useNativeDriver: false,
        }).start();

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (e, gesture) => {
        pan.flattenOffset();
        setIsDragging(false);

        const currentX = (pan.x as any)._value;
        const currentY = (pan.y as any)._value;

        // Check if dropped in trash
        if (checkTrashCollision(currentX, currentY)) {
          // Animate to trash and remove
          Animated.parallel([
            Animated.timing(scale, {
              toValue: 0,
              duration: 300,
              useNativeDriver: false,
            }),
            Animated.spring(pan, {
              toValue: { x: SCREEN_WIDTH - 150, y: 400 },
              useNativeDriver: false,
            }),
          ]).start(() => {
            onRemove(item.id);
          });
        } else {
          // Spring back to normal size
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: false,
          }).start();

          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.clutterItem,
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale },
          ],
        },
        isDragging && styles.clutterItemDragging,
      ]}
    >
      <Text style={styles.clutterEmoji}>{item.emoji}</Text>
    </Animated.View>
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
  hallwayContainer: {
    flex: 1,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.xl,
  },
  hallwayGradient: {
    flex: 1,
    position: 'relative',
  },
  hallwayFloor: {
    padding: Spacing.base,
    alignItems: 'center',
  },
  hallwayText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
    marginBottom: Spacing.xs,
  },
  instructionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[700],
    textAlign: 'center',
  },
  warningText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: '#DC2626',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  clutterItem: {
    position: 'absolute',
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: BorderRadius.lg,
    borderWidth: 3,
    borderColor: Colors.neutral[400],
    ...Shadows.md,
  },
  clutterItemDragging: {
    ...Shadows.xl,
    borderColor: Colors.primary[500],
  },
  clutterEmoji: {
    fontSize: 36,
  },
  trashCan: {
    position: 'absolute',
    width: TRASH_CAN_SIZE,
    height: TRASH_CAN_SIZE,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  trashCanGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.neutral[600],
    borderRadius: BorderRadius.xl,
  },
  trashCanIcon: {
    fontSize: 48,
  },
  trashCanText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginTop: Spacing.xs,
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  successCard: {
    width: '100%',
    maxWidth: 400,
  },
  successGradient: {
    padding: Spacing.xl,
    borderRadius: BorderRadius['3xl'],
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
    ...Shadows.xl,
    position: 'relative',
  },
  successGlowRing: {
    position: 'absolute',
    width: '110%',
    height: '110%',
    borderRadius: BorderRadius['3xl'],
    backgroundColor: 'rgba(255,217,61,0.4)',
    top: -5,
    left: '-5%',
  },
  successIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.lg,
  },
  successIcon: {
    fontSize: 64,
  },
  successTitle: {
    fontSize: Typography.fontSize['4xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: Spacing.xs,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  successSubtitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: 'rgba(255,255,255,0.95)',
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  successInfoCard: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    width: '100%',
    marginBottom: Spacing.base,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  successInfoText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginVertical: Spacing.xs,
  },
  successMessage: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.base,
  },
  successContinueButton: {
    width: '100%',
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  successContinueGradient: {
    paddingVertical: Spacing.base,
    alignItems: 'center',
  },
  successContinueText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
    letterSpacing: 1,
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
  instructionsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    paddingVertical: Spacing['2xl'],
  },
  instructionsCard: {
    width: '100%',
    maxWidth: 500,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.xl,
  },
  instructionsGradient: {
    padding: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    alignItems: 'center',
  },
  instructionsTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  instructionsScroll: {
    width: '100%',
    maxHeight: 400,
    marginBottom: Spacing.md,
  },
  instructionsContent: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    margin: Spacing.xs,
  },
  instructionsHeading: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[700],
    marginBottom: Spacing.xs,
  },
  instructionsText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[700],
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
    marginBottom: Spacing.sm,
  },
  instructionsBullet: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
    marginLeft: Spacing.base,
    marginBottom: Spacing.xs,
  },
  instructionsBold: {
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[700],
  },
  divider: {
    height: 2,
    backgroundColor: Colors.neutral[300],
    marginVertical: Spacing.md,
  },
  startButton: {
    backgroundColor: Colors.accent.yellow,
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.sm,
    ...Shadows.lg,
  },
  startButtonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
  },
});
