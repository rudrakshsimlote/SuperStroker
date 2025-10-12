import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { usePlayer } from '../context/PlayerContext';
import { CloudTTSService } from '../services/CloudTTSService';
import { ArrowLeftIcon, PhoneCallIcon, CloseIcon, CheckIcon, LightbulbIcon, UserIcon } from '../components/Icons';
import { Colors } from '../theme/design';

interface Call911SimulationGameProps {
  onComplete: (score: number) => void;
  onExit: () => void;
  childName: string;
  childAddress: string;
  childPhone: string;
}

interface DialogueOption {
  text: string;
  correct: boolean;
  feedback: string;
}

export const Call911SimulationGame: React.FC<Call911SimulationGameProps> = ({
  onComplete,
  onExit,
  childName,
  childAddress,
  childPhone,
}) => {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [showPhoneDialer, setShowPhoneDialer] = useState(true);
  const [dialedNumber, setDialedNumber] = useState('');

  const dialogue = [
    {
      operator: "911, what's your emergency?",
      options: [
        {
          text: "My grandma is acting weird!",
          correct: false,
          feedback: "Try to be more specific about what's happening!",
        },
        {
          text: "My grandma's face is drooping on one side and she can't speak clearly!",
          correct: true,
          feedback: "Perfect! You described the specific symptoms clearly!",
        },
        {
          text: "I don't know, she just fell down.",
          correct: false,
          feedback: "It's important to describe exactly what you see happening!",
        },
      ] as DialogueOption[],
    },
    {
      operator: "Okay, stay calm. What's your address?",
      options: [
        {
          text: "Um... I don't remember",
          correct: false,
          feedback: "This is why we learned your address! Always remember it!",
        },
        {
          text: childAddress || "123 Main Street",
          correct: true,
          feedback: "Great! You remembered your address!",
        },
        {
          text: "It's the house with the red door",
          correct: false,
          feedback: "The operator needs your exact address!",
        },
      ] as DialogueOption[],
    },
    {
      operator: "Can you describe what you're seeing right now? Is she awake?",
      options: [
        {
          text: "I don't know what to look for",
          correct: false,
          feedback: "Describe exactly what you see - is she awake, can she move, how is she breathing?",
        },
        {
          text: "Yes, she's awake but her speech is slurred and one side of her mouth is drooping.",
          correct: true,
          feedback: "Excellent! Those are very important details!",
        },
        {
          text: "She looks fine to me",
          correct: false,
          feedback: "Be specific about what you're observing!",
        },
      ] as DialogueOption[],
    },
    {
      operator: "Can she raise both arms? Are both sides of her body moving normally?",
      options: [
        {
          text: "No, her right arm is weak and drooping down.",
          correct: true,
          feedback: "Perfect! That's crucial information for the paramedics!",
        },
        {
          text: "I'm not sure, I didn't check",
          correct: false,
          feedback: "It's important to observe arm movement and strength!",
        },
        {
          text: "She's moving around fine",
          correct: false,
          feedback: "Be accurate - describe exactly what you see!",
        },
      ] as DialogueOption[],
    },
    {
      operator: "Good job! Help is on the way. Stay with your grandma, keep her calm, and don't give her anything to eat or drink. Can you do that?",
      options: [
        {
          text: "Yes! I'll stay with her and keep her calm until help arrives!",
          correct: true,
          feedback: "Perfect! You're doing everything right!",
        },
        {
          text: "I'm scared, I want to leave",
          correct: false,
          feedback: "It's okay to be scared, but staying with them is important!",
        },
        {
          text: "Should I get her some water?",
          correct: false,
          feedback: "No - never give food or drink during a medical emergency. Wait for paramedics!",
        },
      ] as DialogueOption[],
    },
  ];

  const handleDial = (num: string) => {
    const newNumber = dialedNumber + num;
    setDialedNumber(newNumber);
  };

  const handleCallButton = async () => {
    if (dialedNumber === '911') {
      setShowPhoneDialer(false);
      setScore(score + 20);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await CloudTTSService.speakCharacter('sam', 'Calling 911!');
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      // Wait for audio to complete before showing alert
      await CloudTTSService.speakCharacter('narrator', 'Wrong number! Remember to dial 9-1-1 for emergencies!');

      Alert.alert(
        'Wrong Number!',
        'Remember to dial 9-1-1 for emergencies!\n\nTry again!',
        [{ text: 'Try Again', onPress: () => setDialedNumber(''), style: 'cancel' }]
      );
    }
  };

  const handleClearDialer = () => {
    setDialedNumber('');
  };

  const handleOptionSelect = async (option: DialogueOption) => {
    if (option.correct) {
      setScore(score + 20);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await CloudTTSService.speakCharacter('sam', 'Great job!');

      Alert.alert('Great Job!', option.feedback, [
        {
          text: 'Continue',
          onPress: () => {
            if (step < dialogue.length - 1) {
              setStep(step + 1);
            } else {
              // Game complete - call onComplete immediately to return to story mode
              setTimeout(() => {
                onComplete(score + 20);
              }, 300);
            }
          },
        },
      ]);
    } else {
      // Wrong answer feedback - wait for audio to complete
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      await CloudTTSService.speakCharacter('narrator', `Not quite. ${option.feedback}`);

      Alert.alert(
        'Not Quite...',
        `${option.feedback}\n\nTry selecting a better response!`,
        [{ text: 'Try Again', style: 'cancel' }]
      );
    }
  };

  if (showPhoneDialer) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onExit} style={styles.backButton}>
            <ArrowLeftIcon size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Call 911!</Text>
        </View>

        <View style={styles.phoneContainer}>
          <Text style={styles.instruction}>
            Grandma needs help! Dial 911 on the phone!
          </Text>

          {/* Phone Display */}
          <View style={styles.phoneDisplay}>
            <Text style={styles.phoneNumber}>{dialedNumber || 'Enter Number'}</Text>
          </View>

          {/* Dial Pad */}
          <View style={styles.dialPad}>
            {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']].map(
              (row, rowIndex) => (
                <View key={`row-${rowIndex}`} style={styles.dialRow}>
                  {row.map((num) => (
                    <TouchableOpacity
                      key={`btn-${num}`}
                      style={styles.dialButton}
                      onPress={() => handleDial(num)}
                    >
                      <Text style={styles.dialButtonText}>{num}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.clearButton} onPress={handleClearDialer}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.callButton, dialedNumber.length === 0 && styles.callButtonDisabled]}
              onPress={handleCallButton}
              disabled={dialedNumber.length === 0}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PhoneCallIcon size={20} color="#fff" />
                <Text style={styles.callButtonText}>CALL</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onExit} style={styles.backButton}>
          <ArrowLeftIcon size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Talking to 911</Text>
        <Text style={styles.scoreText}>Score: {score}/120</Text>
      </View>

      <ScrollView style={styles.dialogueContainer}>
        {/* Operator Message */}
        <View style={styles.operatorBubble}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <UserIcon size={20} color="#1976D2" />
            <Text style={styles.operatorLabel}>911 Operator</Text>
          </View>
          <Text style={styles.operatorText}>{dialogue[step].operator}</Text>
        </View>

        {/* Response Options */}
        <View style={styles.optionsContainer}>
          <Text style={styles.optionsLabel}>Choose your response:</Text>
          {dialogue[step].options.map((option, index) => (
            <TouchableOpacity
              key={`step-${step}-option-${index}`}
              style={styles.optionButton}
              onPress={() => handleOptionSelect(option)}
            >
              <Text style={styles.optionText}>{option.text}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tipCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <LightbulbIcon size={20} color="#333" />
            <Text style={styles.tipText}>
              Tip: Be clear, calm, and give accurate information!
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#F44336',
    padding: 16,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 22,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  scoreText: {
    fontSize: 16,
    color: '#FFC107',
    marginTop: 4,
  },
  phoneContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  instruction: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
    marginBottom: 32,
  },
  phoneDisplay: {
    backgroundColor: '#333',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
  },
  phoneNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#0F0',
    textAlign: 'center',
    letterSpacing: 8,
  },
  dialPad: {
    alignItems: 'center',
  },
  dialRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  dialButton: {
    width: 80,
    height: 80,
    backgroundColor: '#E0E0E0',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  dialButtonText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 24,
  },
  clearButton: {
    backgroundColor: '#757575',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
  },
  clearButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  callButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
  },
  callButtonDisabled: {
    backgroundColor: '#BDBDBD',
  },
  callButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  dialogueContainer: {
    flex: 1,
    padding: 16,
  },
  operatorBubble: {
    backgroundColor: '#E3F2FD',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  operatorLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  operatorText: {
    fontSize: 18,
    color: '#333',
  },
  optionsContainer: {
    marginBottom: 24,
  },
  optionsLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 12,
  },
  optionButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  tipCard: {
    backgroundColor: '#FFF9C4',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  tipText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
});
