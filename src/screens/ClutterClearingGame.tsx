import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { usePlayer } from '../context/PlayerContext';
import { POINTS_PER_CORRECT_ANSWER } from '../utils/constants';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, CheckIcon } from '../components/Icons';
import { AudioNarrationService } from '../services/AudioNarrationService';
import { SimpleAnimatedCharacter } from '../components/SimpleAnimatedCharacter';
import { getSimpleGrandmaAnimation } from '../utils/spriteConfigs';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ClutterItem {
  id: number;
  emoji: string;
  name: string;
  position: { x: number; y: number };
  cleared: boolean;
}

const CLUTTER_ITEMS: Omit<ClutterItem, 'id' | 'position' | 'cleared'>[] = [
  { emoji: '📦', name: 'Box' },
  { emoji: '👟', name: 'Shoes' },
  { emoji: '🧸', name: 'Toy' },
  { emoji: '📚', name: 'Books' },
  { emoji: '🎾', name: 'Ball' },
  { emoji: '🧹', name: 'Broom' },
  { emoji: '🎒', name: 'Backpack' },
  { emoji: '🛹', name: 'Skateboard' },
  { emoji: '🪴', name: 'Plant' },
  { emoji: '🧺', name: 'Basket' },
];

const TRASH_CAN_SIZE = 80;
const ITEM_SIZE = 60;
const HALLWAY_START_Y = 120;

interface DraggableClutterItemProps {
  item: ClutterItem;
  trashCanX: number;
  trashCanY: number;
  onItemCleared: (itemId: number) => void;
}

const DraggableClutterItem: React.FC<DraggableClutterItemProps> = ({
  item,
  trashCanX,
  trashCanY,
  onItemCleared,
}) => {
  const pan = useRef(new Animated.ValueXY(item.position)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const itemPositionRef = useRef(item.position);
  const itemIdRef = useRef(item.id);
  const onItemClearedRef = useRef(onItemCleared);
  const trashCanXRef = useRef(trashCanX);
  const trashCanYRef = useRef(trashCanY);

  // Update refs when props change
  useEffect(() => {
    itemPositionRef.current = item.position;
    itemIdRef.current = item.id;
    onItemClearedRef.current = onItemCleared;
    trashCanXRef.current = trashCanX;
    trashCanYRef.current = trashCanY;
  }, [item.position, item.id, onItemCleared, trashCanX, trashCanY]);

  const checkTrashCanCollision = (x: number, y: number): boolean => {
    const itemCenterX = x + ITEM_SIZE / 2;
    const itemCenterY = y + ITEM_SIZE / 2;
    const trashCenterX = trashCanXRef.current + TRASH_CAN_SIZE / 2;
    const trashCenterY = trashCanYRef.current + TRASH_CAN_SIZE / 2;

    const distance = Math.sqrt(
      Math.pow(itemCenterX - trashCenterX, 2) + Math.pow(itemCenterY - trashCenterY, 2)
    );

    return distance < (TRASH_CAN_SIZE / 2 + ITEM_SIZE / 2);
  };

  const panResponder = useMemo(
    () => PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Animated.spring(scale, {
          toValue: 1.2,
          useNativeDriver: true,
        }).start();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gesture) => {
        const finalX = itemPositionRef.current.x + gesture.dx;
        const finalY = itemPositionRef.current.y + gesture.dy;

        if (checkTrashCanCollision(finalX, finalY)) {
          // Item cleared!
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          AudioNarrationService.speakSuccess('Great job!');

          onItemClearedRef.current(itemIdRef.current);

          // Animate to trash
          Animated.parallel([
            Animated.timing(pan, {
              toValue: { x: trashCanXRef.current - itemPositionRef.current.x, y: trashCanYRef.current - itemPositionRef.current.y },
              duration: 200,
              useNativeDriver: false,
            }),
            Animated.timing(scale, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }),
          ]).start();
        } else {
          // Snap back
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
    []
  );

  if (item.cleared) return null;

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
          left: item.position.x,
          top: item.position.y,
        },
      ]}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
        style={styles.itemGradient}
      >
        <Text style={styles.itemEmoji}>{item.emoji}</Text>
        <Text style={styles.itemName}>{item.name}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

export const ClutterClearingGame: React.FC = () => {
  const navigation = useNavigation();
  const { completeGame } = usePlayer();

  const [clutterItems, setClutterItems] = useState<ClutterItem[]>([]);
  const [clearedCount, setClearedCount] = useState(0);
  const [score, setScore] = useState(0);
  const [startTime] = useState(Date.now());
  const [gameActive, setGameActive] = useState(true);

  // Trash can position (bottom center)
  const trashCanX = SCREEN_WIDTH / 2 - TRASH_CAN_SIZE / 2;
  const trashCanY = SCREEN_HEIGHT - 180;

  useEffect(() => {
    // Speak instructions
    AudioNarrationService.speakInstruction(
      "Oh no! The hallway is cluttered! Drag items to the trash can to clear the path. A clear hallway prevents falls and keeps Grandma safe!"
    );

    // Generate clutter items
    const items: ClutterItem[] = CLUTTER_ITEMS.map((item, index) => ({
      ...item,
      id: index,
      position: {
        x: Math.random() * (SCREEN_WIDTH - ITEM_SIZE - 40) + 20,
        y: HALLWAY_START_Y + Math.random() * 300 + index * 40,
      },
      cleared: false,
    }));
    setClutterItems(items);

    return () => {
      AudioNarrationService.stop();
    };
  }, []);

  useEffect(() => {
    if (clearedCount === CLUTTER_ITEMS.length && gameActive) {
      finishGame();
    }
  }, [clearedCount, gameActive]);

  const finishGame = async () => {
    setGameActive(false);
    const timeTaken = Date.now() - startTime;

    const badges = [];
    // Check for perfect score
    if (clearedCount === CLUTTER_ITEMS.length) {
      badges.push('safety_champion');
    }

    await AudioNarrationService.speakSuccess(
      `Excellent work! You cleared all ${CLUTTER_ITEMS.length} items! Remember, keeping walkways clear prevents dangerous falls!`
    );

    await completeGame({
      gameType: 'eyes_challenge',
      score,
      correctAnswers: clearedCount,
      totalQuestions: CLUTTER_ITEMS.length,
      pointsEarned: score,
      timeTaken,
      badgesEarned: badges,
    });

    setTimeout(() => {
      navigation.goBack();
    }, 2000);
  };

  const handleGoBack = () => {
    AudioNarrationService.stop();
    navigation.goBack();
  };

  const handleItemCleared = useCallback((itemId: number) => {
    console.log('Item cleared:', itemId);
    setClutterItems((prevItems) =>
      prevItems.map((i) => (i.id === itemId ? { ...i, cleared: true } : i))
    );
    setClearedCount((prevCount) => {
      const newCount = prevCount + 1;
      console.log('Total cleared items:', newCount);
      return newCount;
    });
    setScore((prevScore) => prevScore + POINTS_PER_CORRECT_ANSWER);
  }, []);

  const progressPercentage = (clearedCount / CLUTTER_ITEMS.length) * 100;

  return (
    <LinearGradient colors={['#FFE5B4', '#FFF8DC']} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Clear the Clutter!</Text>
            <Text style={styles.headerSubtitle}>Keep Grandma safe from falls</Text>
          </View>
        </View>

        {/* Score Display */}
        <View style={styles.scoreContainer}>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Cleared</Text>
            <Text style={styles.scoreValue}>
              {clearedCount} / {CLUTTER_ITEMS.length}
            </Text>
          </View>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progressPercentage}%` }]} />
        </View>

        {/* Grandma */}
        <View style={styles.grandmaContainer}>
          <SimpleAnimatedCharacter
            {...getSimpleGrandmaAnimation('worried')}
            autoPlay={true}
            style={styles.grandmaSprite}
          />
          <View style={styles.speechBubble}>
            <LinearGradient
              colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
              style={styles.speechGradient}
            >
              <Text style={styles.speechText}>
                Help me! I can't walk through all this clutter!
              </Text>
            </LinearGradient>
          </View>
        </View>

        {/* Hallway */}
        <View style={styles.hallway}>
          <LinearGradient
            colors={['#8B7355', '#A0826D', '#8B7355']}
            style={styles.hallwayGradient}
          >
            {/* Floor planks */}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={[styles.plank, { top: i * 80 }]} />
            ))}

            {/* Clutter Items */}
            {clutterItems.map((item) => (
              <DraggableClutterItem
                key={item.id}
                item={item}
                trashCanX={trashCanX}
                trashCanY={trashCanY}
                onItemCleared={handleItemCleared}
              />
            ))}
          </LinearGradient>
        </View>

        {/* Trash Can */}
        <View
          style={[
            styles.trashCan,
            { left: trashCanX, top: trashCanY },
          ]}
        >
          <LinearGradient
            colors={['#4CAF50', '#45A049']}
            style={styles.trashCanGradient}
          >
            <Text style={styles.trashCanIcon}>🗑️</Text>
            <Text style={styles.trashCanText}>DRAG HERE</Text>
          </LinearGradient>
        </View>

        {/* Instruction Banner */}
        <View style={styles.instructionBanner}>
          <LinearGradient
            colors={['rgba(76,175,80,0.9)', 'rgba(69,160,73,0.9)']}
            style={styles.instructionGradient}
          >
            <CheckIcon size={20} color={Colors.neutral.white} />
            <Text style={styles.instructionText}>
              Drag clutter to the trash can to clear the hallway!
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
    color: Colors.neutral[800],
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
    marginTop: 2,
  },
  scoreContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.base,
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
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[600],
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.1)',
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
  grandmaContainer: {
    position: 'absolute',
    top: HALLWAY_START_Y - 20,
    left: Spacing.lg,
    zIndex: 10,
  },
  grandmaSprite: {
    width: 80,
    height: 80,
  },
  speechBubble: {
    position: 'absolute',
    left: 90,
    top: 10,
    width: 180,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  speechGradient: {
    padding: Spacing.sm,
  },
  speechText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.xs,
  },
  hallway: {
    flex: 1,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  hallwayGradient: {
    flex: 1,
    position: 'relative',
  },
  plank: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  clutterItem: {
    position: 'absolute',
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  itemGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  itemEmoji: {
    fontSize: 28,
  },
  itemName: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[700],
    marginTop: 2,
  },
  trashCan: {
    position: 'absolute',
    width: TRASH_CAN_SIZE,
    height: TRASH_CAN_SIZE,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.xl,
    zIndex: 5,
  },
  trashCanGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.neutral.white,
  },
  trashCanIcon: {
    fontSize: 36,
  },
  trashCanText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginTop: 2,
  },
  instructionBanner: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  instructionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  instructionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    flex: 1,
  },
});