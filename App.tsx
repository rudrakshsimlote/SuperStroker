import React, { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlayerProvider, usePlayer } from './src/context/PlayerContext';
import { AchievementNotificationProvider } from './src/context/AchievementNotificationContext';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { TabNavigator } from './src/navigation/TabNavigator';
import { AvatarSelectionScreen } from './src/screens/AvatarSelectionScreen';
import { BalanceChallengeGame } from './src/screens/BalanceChallengeGame';
import { EyesChallengeGame } from './src/screens/EyesChallengeGame';
import { FaceDetectiveGame } from './src/screens/FaceDetectiveGame';
import { SpeechChallengeGame } from './src/screens/SpeechChallengeGame';
import { TimeChallengeScreen } from './src/screens/TimeChallengeScreen';
import { StoryIntroScreen } from './src/screens/StoryIntroScreen';
import { FindThePhoneGameScreen } from './src/screens/FindThePhoneGameScreen';
import { StartScreen } from './src/screens/StartScreen';
import { ArmsChallengeGame } from './src/screens/ArmsChallengeGameNew';
import { CertificateScreen } from './src/screens/CertificateScreen';
import { ParentReportScreen } from './src/screens/ParentReportScreen';
import { RPGStoryMode } from './src/screens/RPGStoryMode';
import { CloudTTSService } from './src/services/CloudTTSService';
import { AudioNarrationService } from './src/services/AudioNarrationService';
import { HapticService } from './src/services/HapticService';
import { TTS_CONFIG } from './src/config/tts-config';
import { EquipmentUnlockScreen } from './src/screens/EquipmentUnlockScreen';
import { EquipmentCollectionScreen } from './src/screens/EquipmentCollectionScreen';
import { AdvancedStrokeEducationScreen } from './src/screens/AdvancedStrokeEducationScreen';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { hasProfile, isLoading } = usePlayer();
  const routeNameRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    // Initialize services
    const initializeServices = async () => {
      // Initialize cloud TTS service for natural voices
      await CloudTTSService.initialize(TTS_CONFIG.OPENAI_API_KEY || undefined);
      
      // Initialize haptic feedback service
      await HapticService.initialize();
    };
    
    initializeServices();
  }, []);

  // Stop audio when navigation state changes
  const handleNavigationStateChange = async () => {
    try {
      // Stop all audio on navigation to prevent overlap
      await Promise.all([
        CloudTTSService.stop(),
        AudioNarrationService.stop(),
      ]);
    } catch (error) {
      console.error('Error stopping audio on navigation:', error);
    }
  };

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer
      onStateChange={handleNavigationStateChange}
      onReady={() => {
        // Track the initial route
        routeNameRef.current = 'initial';
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: true,
          gestureDirection: 'horizontal',
          animationDuration: 300,
        }}
      >
        {!hasProfile ? (
          <>
            <Stack.Screen
              name="Start"
              component={StartScreen}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="Onboarding"
              component={OnboardingScreen}
              options={{ gestureEnabled: false }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Main"
              component={TabNavigator}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen name="AvatarSelection" component={AvatarSelectionScreen} />
            {/* @ts-expect-error - StoryIntroScreen props are correctly typed at runtime */}
            <Stack.Screen name="StoryIntro" component={StoryIntroScreen} />
            <Stack.Screen name="BalanceChallenge" component={BalanceChallengeGame} />
            <Stack.Screen name="EyesChallenge" component={EyesChallengeGame} />
            <Stack.Screen name="FaceDetective" component={FaceDetectiveGame} />
            <Stack.Screen name="ArmsChallenge" component={ArmsChallengeGame} />
            <Stack.Screen name="SpeechChallenge" component={SpeechChallengeGame} />
            <Stack.Screen name="TimeChallenge" component={TimeChallengeScreen} />
            <Stack.Screen name="FindThePhone" component={FindThePhoneGameScreen} />
            <Stack.Screen name="Certificate" component={CertificateScreen} />
            <Stack.Screen name="ParentReport" component={ParentReportScreen} />
            <Stack.Screen name="RPGStory" component={RPGStoryMode} />
            <Stack.Screen name="EquipmentUnlock" component={EquipmentUnlockScreen} />
            <Stack.Screen name="EquipmentCollection" component={EquipmentCollectionScreen} />
            <Stack.Screen name="AdvancedEducation" component={AdvancedStrokeEducationScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AchievementNotificationProvider>
      <PlayerProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </PlayerProvider>
    </AchievementNotificationProvider>
  );
}
