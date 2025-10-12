import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import {
  POINTS_PER_CORRECT_ANSWER,
  BONUS_POINTS_QUICK_RESPONSE,
  TIME_ATTACK_TIME_LIMIT,
} from '../utils/constants';
import { TimerIcon, WarningIcon } from '../components/Icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme/design';

interface Scenario {
  scenario: string;
  question: string;
  options: Array<{ text: string; correct: boolean }>;
  explanation: string;
}

const SCENARIOS: Scenario[] = [
  {
    scenario: "Grandma suddenly can't lift her right arm",
    question: 'What should you do?',
    options: [
      { text: 'Call 911 immediately', correct: true },
      { text: 'Wait to see if it gets better', correct: false },
      { text: 'Give her some water', correct: false },
    ],
    explanation: 'Arm weakness is a stroke sign! Call 911 right away!',
  },
  {
    scenario: "Dad's speech is suddenly slurred",
    question: 'What is this a sign of?',
    options: [
      { text: 'Just tired', correct: false },
      { text: 'Possible stroke - call 911', correct: true },
      { text: 'Ate too fast', correct: false },
    ],
    explanation: 'Slurred speech is the "S" in BE FAST - call 911!',
  },
  {
    scenario: 'Your teacher suddenly has trouble seeing',
    question: 'This could be a stroke because:',
    options: [
      { text: 'Eyes are part of BE FAST', correct: true },
      { text: 'They need glasses', correct: false },
      { text: 'The lights are dim', correct: false },
    ],
    explanation: 'Vision problems are the "E" (Eyes) in BE FAST!',
  },
  {
    scenario: "Mom's face is drooping on one side",
    question: 'First thing to do:',
    options: [
      { text: 'Tell an adult and call 911', correct: true },
      { text: 'Take a photo', correct: false },
      { text: 'Wait an hour', correct: false },
    ],
    explanation: 'Face drooping is a clear stroke sign. Act FAST!',
  },
  {
    scenario: 'Uncle is suddenly dizzy and falling',
    question: 'What does this relate to?',
    options: [
      { text: 'Balance - the "B" in BE FAST', correct: true },
      { text: "He's clumsy", correct: false },
      { text: 'Floor is slippery', correct: false },
    ],
    explanation: 'Sudden balance loss is the "B" in BE FAST!',
  },
  {
    scenario: 'You see ANY stroke sign',
    question: 'What does "T" in BE FAST mean?',
    options: [
      { text: 'Time to call 911 NOW', correct: true },
      { text: 'Take your time', correct: false },
      { text: 'Try home remedies', correct: false },
    ],
    explanation: '"T" = Time! Every second counts in a stroke!',
  },
  {
    scenario: "Neighbor can't repeat a simple sentence",
    question: 'This is the _____ sign:',
    options: [
      { text: 'Speech (S) sign', correct: true },
      { text: 'Talking (T) sign', correct: false },
      { text: 'Hearing sign', correct: false },
    ],
    explanation: 'Speech difficulty is the "S" in BE FAST!',
  },
  {
    scenario: 'Someone shows 2 or more stroke signs',
    question: 'How quickly should you act?',
    options: [
      { text: 'Immediately - call 911', correct: true },
      { text: 'In a few hours', correct: false },
      { text: 'Next day', correct: false },
    ],
    explanation: 'Act FAST! Quick action saves lives and brains!',
  },
];

export const TimeAttackGame: React.FC = () => {
  const navigation = useNavigation();
  const { completeGame } = usePlayer();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(TIME_ATTACK_TIME_LIMIT);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackData, setFeedbackData] = useState<{
    isCorrect: boolean;
    explanation: string;
    quickBonus: boolean;
  } | null>(null);
  const [startTime] = useState(Date.now());

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    startQuestionTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestion]);

  const startQuestionTimer = () => {
    setTimeRemaining(TIME_ATTACK_TIME_LIMIT);
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTimeout = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    setFeedbackData({
      isCorrect: false,
      explanation: 'Time\'s up! In a real stroke, every second counts!',
      quickBonus: false,
    });
    setShowFeedback(true);

    setTimeout(() => {
      setShowFeedback(false);
      nextQuestion();
    }, 2000);
  };

  const handleAnswer = (option: { text: string; correct: boolean }) => {
    if (timerRef.current) clearInterval(timerRef.current);

    const isCorrect = option.correct;
    const quickBonus = timeRemaining > 5;

    if (isCorrect) {
      const points = POINTS_PER_CORRECT_ANSWER + (quickBonus ? BONUS_POINTS_QUICK_RESPONSE : 0);
      setCorrectAnswers(correctAnswers + 1);
      setScore(score + points);
    }

    setFeedbackData({
      isCorrect,
      explanation: SCENARIOS[currentQuestion].explanation,
      quickBonus: isCorrect && quickBonus,
    });
    setShowFeedback(true);

    setTimeout(() => {
      setShowFeedback(false);
      nextQuestion();
    }, 2000);
  };

  const nextQuestion = () => {
    if (currentQuestion < SCENARIOS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishGame();
    }
  };

  const finishGame = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const timeTaken = Date.now() - startTime;

    await completeGame({
      gameType: 'time_attack',
      score,
      correctAnswers,
      totalQuestions: SCENARIOS.length,
      pointsEarned: score,
      timeTaken,
      badgesEarned: [],
    });

    navigation.navigate('GameHub' as never);
  };

  const scenario = SCENARIOS[currentQuestion];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.questionNumber}>
          Question {currentQuestion + 1}/{SCENARIOS.length}
        </Text>
        <View
          style={[
            styles.timerBadge,
            { backgroundColor: timeRemaining <= 3 ? '#FF9800' : '#FFC107' },
          ]}
        >
          <TimerIcon size={20} color="#333" />
          <Text style={styles.timerText}>{timeRemaining}s</Text>
        </View>
      </View>

      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            { width: `${((currentQuestion + 1) / SCENARIOS.length) * 100}%` },
          ]}
        />
      </View>

      <Text style={styles.scoreText}>Score: {score}</Text>

      {/* Scenario Card */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.scenarioCard}>
          <View style={styles.scenarioLabelContainer}>
            <WarningIcon size={16} color="#D32F2F" />
            <Text style={styles.scenarioLabel}>Emergency Scenario</Text>
          </View>
          <Text style={styles.scenarioText}>{scenario.scenario}</Text>
          <Text style={styles.questionText}>{scenario.question}</Text>
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {scenario.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.optionButton}
              onPress={() => handleAnswer(option)}
            >
              <Text style={styles.optionText}>{option.text}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Emergency Reminder */}
        <View style={styles.reminderCard}>
          <WarningIcon size={24} color="#333" />
          <Text style={styles.reminderText}>
            Remember: In real emergencies, call 911 or get an adult!
          </Text>
        </View>
      </ScrollView>

      {/* Feedback Modal */}
      <Modal visible={showFeedback} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.feedbackCard,
              { backgroundColor: feedbackData?.isCorrect ? '#4CAF50' : '#F44336' },
            ]}
          >
            <Text style={styles.feedbackEmoji}>
              {feedbackData?.isCorrect ? '✓' : '✗'}
            </Text>
            <Text style={styles.feedbackTitle}>
              {feedbackData?.isCorrect ? 'Correct!' : 'Not quite!'}
            </Text>
            <Text style={styles.feedbackText}>{feedbackData?.explanation}</Text>
            {feedbackData?.quickBonus && (
              <View style={styles.bonusBadge}>
                <Text style={styles.bonusText}>
                  ⚡ Quick bonus: +{BONUS_POINTS_QUICK_RESPONSE} points!
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F44336',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  questionNumber: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  timerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 16,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFC107',
    borderRadius: 10,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 8,
  },
  scrollContent: {
    padding: 16,
  },
  scenarioCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  scenarioLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  scenarioLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D32F2F',
  },
  scenarioText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  questionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: 16,
  },
  optionButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
  },
  optionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  reminderCard: {
    backgroundColor: 'rgba(255, 193, 7, 0.9)',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderText: {
    flex: 1,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedbackCard: {
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    minWidth: 280,
  },
  feedbackEmoji: {
    fontSize: 60,
    color: '#fff',
    marginBottom: 16,
  },
  feedbackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  feedbackText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
  bonusBadge: {
    backgroundColor: '#FFC107',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 12,
  },
  bonusText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
});
