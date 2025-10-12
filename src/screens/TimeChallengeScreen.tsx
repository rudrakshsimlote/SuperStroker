import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import { FindThePhoneGame } from './FindThePhoneGame';
import { Call911SimulationGame } from './Call911SimulationGame';
import { ArrowLeftIcon } from '../components/Icons';
import { Colors } from '../theme/design';

export const TimeChallengeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { profile, completeGame } = usePlayer();
  const [stage, setStage] = useState<'find' | '911'>('find');
  const [findPhoneScore, setFindPhoneScore] = useState(0);
  const [startTime] = useState(Date.now());

  const handleFindPhoneComplete = (score: number) => {
    setFindPhoneScore(score);
    setStage('911');
  };

  const handleCall911Complete = async (callScore: number) => {
    const totalScore = findPhoneScore + callScore;
    const timeTaken = Date.now() - startTime;

    await completeGame({
      gameType: 'time_challenge',
      score: totalScore,
      correctAnswers: 2, // Both stages completed
      totalQuestions: 2,
      pointsEarned: totalScore,
      timeTaken,
      badgesEarned: [],
    });

    navigation.goBack();
  };

  const handleExit = () => {
    navigation.goBack();
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  if (!profile) return null;

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
        <ArrowLeftIcon size={24} color={Colors.neutral.white} />
      </TouchableOpacity>

      {stage === 'find' ? (
        <FindThePhoneGame
          onComplete={handleFindPhoneComplete}
          onExit={handleExit}
        />
      ) : (
        <Call911SimulationGame
          onComplete={handleCall911Complete}
          onExit={handleExit}
          childName={profile.name}
          childAddress={profile.address || ''}
          childPhone={profile.phone || ''}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    top: 16,
    width: 44,
    height: 44,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});
