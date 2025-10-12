import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePlayer } from '../context/PlayerContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FindThePhoneGameProps {
  onComplete: (score: number) => void;
  onExit: () => void;
}

export const FindThePhoneGame: React.FC<FindThePhoneGameProps> = ({ onComplete, onExit }) => {
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [found, setFound] = useState(false);
  const { profile } = usePlayer();

  // Random phone position in the kitchen scene
  const [phonePosition] = useState({
    top: Math.random() * (SCREEN_HEIGHT - 300) + 100,
    left: Math.random() * (SCREEN_WIDTH - 100) + 20,
  });

  useEffect(() => {
    if (!found) {
      const timer = setInterval(() => {
        setTimeElapsed((prev) => prev + 0.1);
      }, 100);
      return () => clearInterval(timer);
    }
  }, [found]);

  const handlePhonePress = () => {
    setFound(true);
    const score = Math.max(100 - Math.floor(timeElapsed * 2), 20);

    setTimeout(() => {
      Alert.alert(
        'Phone Found!',
        `Great job! You found it in ${timeElapsed.toFixed(1)} seconds!`,
        [{ text: 'Next', onPress: () => onComplete(score) }]
      );
    }, 500);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onExit} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>T - TIME TO CALL 911!</Text>
        <Text style={styles.timer}>{timeElapsed.toFixed(1)}s</Text>
      </View>

      {/* Kitchen Scene */}
      <View style={styles.scene}>
        <Text style={styles.instruction}>🏠 Find the phone in Grandma's kitchen!</Text>

        {/* Kitchen Background (simplified with emojis) */}
        <View style={styles.kitchen}>
          {/* Decorative kitchen items */}
          <Text style={[styles.kitchenItem, { top: 50, left: 30 }]}>🍳</Text>
          <Text style={[styles.kitchenItem, { top: 80, right: 40 }]}>☕</Text>
          <Text style={[styles.kitchenItem, { top: 200, left: 50 }]}>🍽️</Text>
          <Text style={[styles.kitchenItem, { top: 180, right: 60 }]}>🧊</Text>
          <Text style={[styles.kitchenItem, { top: 320, left: 40 }]}>🪴</Text>
          <Text style={[styles.kitchenItem, { top: 340, right: 50 }]}>📚</Text>
          <Text style={[styles.kitchenItem, { top: 420, left: 70 }]}>🧺</Text>
          <Text style={[styles.kitchenItem, { top: 450, right: 70 }]}>🗑️</Text>
          <Text style={[styles.kitchenItem, { top: 120, left: SCREEN_WIDTH / 2 - 20 }]}>🥛</Text>
          <Text style={[styles.kitchenItem, { top: 280, left: SCREEN_WIDTH / 2 - 15 }]}>🍞</Text>

          {/* The Phone! */}
          {!found ? (
            <TouchableOpacity
              style={[styles.phoneButton, phonePosition]}
              onPress={handlePhonePress}
              activeOpacity={0.7}
            >
              <Text style={styles.phone}>📱</Text>
            </TouchableOpacity>
          ) : (
            <View style={[styles.phoneButton, phonePosition]}>
              <Text style={styles.phoneFound}>✅</Text>
            </View>
          )}
        </View>

        <Text style={styles.hint}>Tap the phone when you find it!</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9C4',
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
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 22,
  },
  backIcon: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  timer: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFC107',
    marginTop: 8,
  },
  scene: {
    flex: 1,
    padding: 16,
  },
  instruction: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 12,
    borderRadius: 12,
  },
  kitchen: {
    flex: 1,
    backgroundColor: '#FFE082',
    borderRadius: 16,
    borderWidth: 4,
    borderColor: '#FFA726',
    position: 'relative',
    overflow: 'hidden',
  },
  kitchenItem: {
    position: 'absolute',
    fontSize: 40,
    opacity: 0.7,
  },
  phoneButton: {
    position: 'absolute',
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 12,
  },
  phone: {
    fontSize: 48,
  },
  phoneFound: {
    fontSize: 48,
  },
  hint: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginTop: 16,
    fontStyle: 'italic',
  },
});
