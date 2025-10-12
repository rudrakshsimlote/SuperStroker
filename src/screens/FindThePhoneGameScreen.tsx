import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { PhoneIcon, CloseIcon, CheckIcon, ArrowLeftIcon, ClockIcon } from '../components/Icons';
import { usePlayer } from '../context/PlayerContext';
import { handleEquipmentUnlock, handleCertificateNavigation } from '../utils/equipment-unlock-helper';
import { CloudTTSService } from '../services/CloudTTSService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface KitchenItem {
  id: string;
  name: string;
  emoji: string;
  position: { x: number; y: number };
  isPhone: boolean;
  isDistractor?: boolean;
}

const ALL_ITEMS = [
  { name: 'Fridge', emoji: '🧊', isPhone: false },
  { name: 'Stove', emoji: '🍳', isPhone: false },
  { name: 'Coffee', emoji: '☕', isPhone: false },
  { name: 'Plant', emoji: '🪴', isPhone: false },
  { name: 'Bowl', emoji: '🥣', isPhone: false },
  { name: 'Plate', emoji: '🍽️', isPhone: false },
  { name: 'Cup', emoji: '🥤', isPhone: false },
  { name: 'Clock', emoji: '⏰', isPhone: false },
  { name: 'Book', emoji: '📖', isPhone: false },
  { name: 'Apple', emoji: '🍎', isPhone: false },
  { name: 'Bread', emoji: '🍞', isPhone: false },
  { name: 'Pot', emoji: '🍲', isPhone: false },
  { name: 'Pan', emoji: '🍳', isPhone: false },
  { name: 'Spoon', emoji: '🥄', isPhone: false },
  { name: 'Fork', emoji: '🍴', isPhone: false },
  { name: 'Knife', emoji: '🔪', isPhone: false },
  { name: 'Towel', emoji: '🧻', isPhone: false },
  { name: 'Keys', emoji: '🔑', isPhone: false },
  { name: 'Mug', emoji: '☕', isPhone: false },
  { name: 'Bottle', emoji: '🍼', isPhone: false },
];

const TIME_LIMIT = 30; // 30 seconds to find phone
const MAX_WRONG_CLICKS = 5; // Can only click wrong 5 times

interface FindThePhoneGameProps {
  route?: {
    params?: {
      returnToStory?: boolean;
      nextSceneIndex?: number;
    };
  };
}

export const FindThePhoneGameScreen: React.FC<FindThePhoneGameProps> = ({ route }) => {
  const navigation = useNavigation();
  const { profile, completeGame } = usePlayer();
  const { returnToStory, nextSceneIndex } = route?.params || {};

  const [kitchenItems, setKitchenItems] = useState<KitchenItem[]>([]);
  const [foundPhone, setFoundPhone] = useState(false);
  const [phoneDialed, setPhoneDialed] = useState(false);
  const [dialedNumber, setDialedNumber] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(TIME_LIMIT);
  const [wrongClicks, setWrongClicks] = useState(0);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [show911Dialog, setShow911Dialog] = useState(false);
  const [conversationStep, setConversationStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [startTime] = useState(Date.now());
  const [totalTime, setTotalTime] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const phoneScale = useRef(new Animated.Value(1)).current;
  const phoneRotate = useRef(new Animated.Value(0)).current;
  const successPulse = useRef(new Animated.Value(1)).current;
  const timerPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    generateRandomItems();

    // Start timer
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          if (!foundPhone) {
            handleGameOver(false);
          }
          return 0;
        }

        // Pulse timer when time is running out
        if (prev <= 10) {
          Animated.sequence([
            Animated.timing(timerPulse, {
              toValue: 1.2,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(timerPulse, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
          ]).start();

          if (prev === 10) {
            CloudTTSService.speakCharacter('narrator', 'Hurry! Only 10 seconds left!');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }
        }

        return prev - 1;
      });
    }, 1000);

    // Speak instructions
    CloudTTSService.speakCharacter('narrator',
      'Emergency! Grandma needs help! Find the phone in the cluttered kitchen and dial 911 fast! You have 30 seconds!'
    );

    // Phone hint animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(phoneScale, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(phoneScale, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      CloudTTSService.stop();
    };
  }, []);

  const generateRandomItems = () => {
    const itemCount = 20; // More items = harder
    const items: KitchenItem[] = [];
    const usedPositions: Set<string> = new Set();

    // Shuffle and select items
    const shuffled = [...ALL_ITEMS].sort(() => Math.random() - 0.5);
    const selectedItems = shuffled.slice(0, itemCount - 1);

    // Add phone
    selectedItems.push({ name: 'Phone', emoji: '📱', isPhone: true });

    // Generate random positions
    selectedItems.forEach((itemData, index) => {
      let position: { x: number; y: number };
      let posKey: string;
      let attempts = 0;

      do {
        // Random position within safe bounds
        position = {
          x: Math.random() * (SCREEN_WIDTH - 140) + 20,
          y: Math.random() * 320 + 20,
        };
        posKey = `${Math.floor(position.x / 60)}-${Math.floor(position.y / 60)}`;
        attempts++;
      } while (usedPositions.has(posKey) && attempts < 50);

      usedPositions.add(posKey);

      items.push({
        id: `item-${index}`,
        name: itemData.name,
        emoji: itemData.emoji,
        position,
        isPhone: itemData.isPhone,
      });
    });

    setKitchenItems(items);
  };

  useEffect(() => {
    if (foundPhone) {
      // Celebrate finding the phone
      Animated.parallel([
        Animated.spring(phoneRotate, {
          toValue: 1,
          tension: 40,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(successPulse, {
              toValue: 1.3,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(successPulse, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();

      setTotalTime(TIME_LIMIT - timeRemaining);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      CloudTTSService.speakCharacter('sam', 'You found it! Now dial 911 fast!');
    }
  }, [foundPhone]);

  const handleItemPress = (item: KitchenItem) => {
    if (foundPhone || phoneDialed) return;

    if (item.isPhone) {
      setFoundPhone(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      // Wrong item
      setWrongClicks(prev => {
        const newCount = prev + 1;
        if (newCount >= MAX_WRONG_CLICKS) {
          handleGameOver(false);
        }
        return newCount;
      });

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const messages = [
        "That's not it! Keep looking!",
        'Wrong item! Find the phone!',
        'Not the phone! Hurry!',
      ];
      CloudTTSService.speakCharacter('sam', messages[Math.floor(Math.random() * messages.length)]);
    }
  };

  const totalTimeRef = useRef(0);

  const handleDialPad = (digit: string) => {
    if (dialedNumber.length < 3) {
      setDialedNumber(dialedNumber + digit);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      if (dialedNumber + digit === '911') {
        setPhoneDialed(true);
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        // Calculate total elapsed time from game start to dialing 911
        const finalTime = TIME_LIMIT - timeRemaining;
        setTotalTime(finalTime);
        totalTimeRef.current = finalTime;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        CloudTTSService.speakCharacter('narrator', '911, what is your emergency?');
        setTimeout(() => {
          setShow911Dialog(true);
        }, 1000);
      }
    }
  };

  const handleClearDigit = () => {
    setDialedNumber(dialedNumber.slice(0, -1));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // 911 Conversation Questions - Use profile data for personalization
  const CONVERSATION_QUESTIONS = [
    {
      question: "911, what is your emergency?",
      options: [
        { text: "My grandma is having stroke symptoms!", correct: true },
        { text: "I need pizza delivered", correct: false },
        { text: "My toy is broken", correct: false },
      ],
    },
    {
      question: "What is your address or location?",
      options: [
        { text: profile?.address || "123 Main Street", correct: true },
        { text: "I don't know", correct: false },
        { text: "At home", correct: false },
      ],
    },
    {
      question: "What symptoms is she showing?",
      options: [
        { text: "Face drooping, arm weakness, slurred speech", correct: true },
        { text: "Just feeling tired", correct: false },
        { text: "She has a headache", correct: false },
      ],
    },
  ];

  const handle911Answer = async (answerIndex: number) => {
    const currentQuestion = CONVERSATION_QUESTIONS[conversationStep];
    const isCorrect = currentQuestion.options[answerIndex].correct;

    // Mark this answer as selected to show visual feedback
    setSelectedAnswerIndex(answerIndex);
    setSelectedAnswers([...selectedAnswers, currentQuestion.options[answerIndex].text]);

    if (isCorrect) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await CloudTTSService.speakCharacter('narrator', 'Perfect! That\'s exactly right!');
    } else {
      // Strong feedback for wrong answer
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      await CloudTTSService.speakCharacter('narrator', 'That\'s not the right choice! In a real emergency, you need to give clear, specific information to 911. Let\'s continue.');
    }

    // Small delay before proceeding
    await new Promise(resolve => setTimeout(resolve, 800));

    if (conversationStep < CONVERSATION_QUESTIONS.length - 1) {
      setConversationStep(conversationStep + 1);
      setSelectedAnswerIndex(null); // Reset selection for next question
      CloudTTSService.speakCharacter('narrator', CONVERSATION_QUESTIONS[conversationStep + 1].question);
    } else {
      // Conversation complete - use ref to get the correct final time
      setShow911Dialog(false);
      handleGameOver(true, totalTimeRef.current);
    }
  };

  const handleGameOver = async (success: boolean, timeTaken?: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    const finalTime = timeTaken || (Date.now() - startTime);

    if (success) {
      await CloudTTSService.speakCharacter('sam',
        `Perfect! You found the phone and called 911 in ${Math.floor(finalTime)} seconds! Great job staying calm in an emergency!`
      );

      const result = {
        gameType: 'time_challenge' as const,
        score: Math.max(1000 - finalTime, 100),
        correctAnswers: 2,
        totalQuestions: 2,
        pointsEarned: Math.max(1000 - finalTime, 100),
        timeTaken: finalTime,
        badgesEarned: finalTime < 15000 ? ['speed_dialer'] : [],
      };

      // Complete game and check if all games are now finished
      const allGamesComplete = await completeGame(result);

      // Handle story mode progression - skip modal and return immediately
      if (returnToStory && nextSceneIndex !== undefined) {
        setTimeout(() => {
          // @ts-expect-error - Navigation params are correctly typed at runtime
          navigation.navigate('RPGStory', {
            resumeFromScene: nextSceneIndex,
          });
        }, 500);
      } else if (profile) {
        // Only show modal when NOT in story mode
        setShowSuccessModal(true);
        // Check if certificate should be shown (all games complete for first time)
        const showedCertificate = handleCertificateNavigation(navigation as any, allGamesComplete);

        // If not showing certificate, check for equipment unlock
        if (!showedCertificate) {
          const unlocked = handleEquipmentUnlock(navigation as any, profile, result);
          if (!unlocked) {
            setTimeout(() => {
              navigation.goBack();
            }, 3000);
          }
        }
      } else {
        setTimeout(() => {
          navigation.goBack();
        }, 3000);
      }
    } else {
      setShowFailModal(true);
      await CloudTTSService.speakCharacter('narrator',
        "Time's up! In a real emergency, every second counts. Practice finding your phone quickly and memorize 911!"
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
      }, 4000);
    }
  };

  const handleGoBack = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    CloudTTSService.stop();
    navigation.goBack();
  };

  const rotation = phoneRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const getTimeColor = () => {
    if (timeRemaining <= 5) return Colors.error;
    if (timeRemaining <= 10) return Colors.warning;
    return Colors.success;
  };

  return (
    <LinearGradient colors={[Colors.book.grandmaYellow, Colors.accent.yellow]} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ArrowLeftIcon size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>EMERGENCY!</Text>
            <Animated.View style={{ transform: [{ scale: timerPulse }] }}>
              <Text style={[styles.headerSubtitle, { color: getTimeColor() }]}>
                Time: {timeRemaining}s
              </Text>
            </Animated.View>
          </View>
          <View style={styles.wrongClicksContainer}>
            <View style={styles.wrongClicksContent}>
              <CloseIcon size={16} color={wrongClicks > 3 ? Colors.error : Colors.neutral[800]} />
              <Text style={[styles.wrongClicksText, wrongClicks > 3 && { color: Colors.error }]}>
                {wrongClicks}/{MAX_WRONG_CLICKS}
              </Text>
            </View>
          </View>
        </View>

        {/* Instructions Banner */}
        {!foundPhone && (
          <View style={styles.instructionBanner}>
            <LinearGradient
              colors={[Colors.book.samHero, Colors.accent.orange]}
              style={styles.instructionGradient}
            >
              <PhoneIcon size={24} color={Colors.neutral.white} />
              <Text style={styles.instructionText}>
                Find the 📱 phone in the messy kitchen!
              </Text>
            </LinearGradient>
          </View>
        )}

        {/* Kitchen Scene */}
        <View style={styles.kitchenContainer}>
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(250,240,230,0.9)']}
            style={styles.kitchenGradient}
          >
            <Text style={styles.kitchenTitle}>🏠 Grandma's Messy Kitchen</Text>

            {/* Kitchen Items */}
            <View style={styles.itemsContainer}>
              {kitchenItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.kitchenItem,
                    {
                      left: item.position.x,
                      top: item.position.y,
                    },
                  ]}
                  onPress={() => handleItemPress(item)}
                  activeOpacity={0.7}
                  disabled={foundPhone}
                >
                  <Animated.View
                    style={[
                      styles.itemContent,
                      item.isPhone && !foundPhone && { transform: [{ scale: phoneScale }] },
                      item.isPhone && foundPhone && {
                        transform: [{ scale: successPulse }, { rotate: rotation }],
                      },
                    ]}
                  >
                    <Text style={[styles.itemEmoji, item.isPhone && foundPhone && styles.foundEmoji]}>
                      {item.emoji}
                    </Text>
                  </Animated.View>
                </TouchableOpacity>
              ))}
            </View>
          </LinearGradient>
        </View>

        {/* Dial Pad - Show after finding phone */}
        {foundPhone && !phoneDialed && (
          <View style={styles.dialPadContainer}>
            <LinearGradient
              colors={[Colors.primary[600], Colors.primary[700]]}
              style={styles.dialPadGradient}
            >
              <View style={styles.dialDisplay}>
                <PhoneIcon size={24} color={Colors.accent.yellow} />
                <Text style={styles.dialDisplayText}>
                  {dialedNumber || 'Dial 911'}
                </Text>
                {dialedNumber && (
                  <TouchableOpacity onPress={handleClearDigit} style={styles.clearButton}>
                    <CloseIcon size={20} color={Colors.accent.yellow} />
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.numberPad}>
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((digit, index) => (
                  <TouchableOpacity
                    key={`dial-${digit}-${index}`}
                    style={styles.dialButton}
                    onPress={() => handleDialPad(digit)}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                      style={styles.dialButtonGradient}
                    >
                      <Text style={styles.dialButtonText}>{digit}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Success Modal */}
        <Modal visible={showSuccessModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <LinearGradient
              colors={[Colors.success, Colors.accent.lime]}
              style={styles.modalCard}
            >
              <View style={styles.modalIcon}>
                <CheckIcon size={64} color={Colors.neutral.white} />
              </View>
              <Text style={styles.modalTitle}>HERO!</Text>
              <Text style={styles.modalText}>
                You found the phone and called 911 in {Math.floor(totalTimeRef.current)}s!
              </Text>

              <View style={styles.reminderBox}>
                <Text style={styles.reminderTitle}>📞 Remember to tell 911:</Text>
                <Text style={styles.reminderItem}>✓ Your address</Text>
                <Text style={styles.reminderItem}>✓ What's wrong (stroke symptoms)</Text>
                <Text style={styles.reminderItem}>✓ Who needs help</Text>
              </View>
            </LinearGradient>
          </View>
        </Modal>

        {/* 911 Conversation Dialog */}
        <Modal visible={show911Dialog} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <LinearGradient
              colors={[Colors.primary[600], Colors.primary[700]]}
              style={styles.modalCard}
            >
              <View style={styles.operatorHeader}>
                <PhoneIcon size={32} color={Colors.accent.yellow} />
                <Text style={styles.operatorBadge}>911 OPERATOR</Text>
              </View>

              <View style={styles.conversationBox}>
                <Text style={styles.operatorQuestion}>
                  {CONVERSATION_QUESTIONS[conversationStep].question}
                </Text>
              </View>

              <View style={styles.answerOptionsContainer}>
                {CONVERSATION_QUESTIONS[conversationStep].options.map((option, index) => {
                  // Only show color feedback AFTER selection
                  const isSelected = selectedAnswerIndex === index;
                  const colors: [string, string] = isSelected
                    ? (option.correct
                        ? ['rgba(34,197,94,0.5)', 'rgba(22,163,74,0.5)']  // Green for correct
                        : ['rgba(239,68,68,0.5)', 'rgba(220,38,38,0.5)'])  // Red for incorrect
                    : ['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)'];  // White before selection

                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.answerOption}
                      onPress={() => handle911Answer(index)}
                      activeOpacity={0.8}
                      disabled={selectedAnswerIndex !== null}
                    >
                      <LinearGradient
                        colors={colors}
                        style={styles.answerOptionGradient}
                      >
                        <Text style={styles.answerOptionText}>{option.text}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.conversationProgress}>
                <Text style={styles.conversationProgressText}>
                  Question {conversationStep + 1} of {CONVERSATION_QUESTIONS.length}
                </Text>
              </View>
            </LinearGradient>
          </View>
        </Modal>

        {/* Fail Modal */}
        <Modal visible={showFailModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <LinearGradient
              colors={[Colors.error, '#C0392B']}
              style={styles.modalCard}
            >
              <View style={styles.modalIcon}>
                <CloseIcon size={64} color={Colors.neutral.white} />
              </View>
              <Text style={styles.modalTitle}>Time's Up!</Text>
              <Text style={styles.modalText}>
                {wrongClicks >= MAX_WRONG_CLICKS
                  ? `Too many wrong clicks! In an emergency, stay calm and focused.`
                  : `You ran out of time! Practice finding your phone quickly in case of emergency.`}
              </Text>

              <View style={styles.reminderBox}>
                <Text style={styles.reminderTitle}>💡 Tips:</Text>
                <Text style={styles.reminderItem}>• Keep your phone in a consistent spot</Text>
                <Text style={styles.reminderItem}>• Memorize 911</Text>
                <Text style={styles.reminderItem}>• Stay calm in emergencies</Text>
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
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    ...Shadows.md,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.error,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    marginTop: 2,
  },
  wrongClicksContainer: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
    ...Shadows.sm,
  },
  wrongClicksContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  wrongClicksText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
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
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  kitchenContainer: {
    flex: 1,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.lg,
  },
  kitchenGradient: {
    flex: 1,
    padding: Spacing.base,
  },
  kitchenTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  itemsContainer: {
    flex: 1,
    position: 'relative',
  },
  kitchenItem: {
    position: 'absolute',
  },
  itemContent: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.sm,
  },
  itemEmoji: {
    fontSize: 32,
  },
  foundEmoji: {
    fontSize: 42,
  },
  dialPadContainer: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    ...Shadows.xl,
  },
  dialPadGradient: {
    padding: Spacing.base,
  },
  dialDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  dialDisplayText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    letterSpacing: 4,
  },
  clearButton: {
    padding: Spacing.xs,
  },
  numberPad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dialButton: {
    width: (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.sm * 4 - Spacing.base * 2) / 3,
    height: 50,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  dialButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  dialButtonText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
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
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.fontSize['4xl'],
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
    marginBottom: Spacing.lg,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  reminderBox: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    width: '100%',
  },
  reminderTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: Spacing.sm,
  },
  reminderItem: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    marginVertical: 2,
  },
  operatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  operatorBadge: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.accent.yellow,
    letterSpacing: 2,
  },
  conversationBox: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  operatorQuestion: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.lg,
  },
  answerOptionsContainer: {
    width: '100%',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  answerOption: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  answerOptionGradient: {
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing.lg,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  answerOptionText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
  conversationProgress: {
    alignItems: 'center',
  },
  conversationProgressText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.7)',
  },
});
