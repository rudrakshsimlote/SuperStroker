import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import { AVATARS } from '../utils/constants';
import { RocketIcon } from '../components/Icons';
import { Colors, Spacing, BorderRadius, Typography } from '../theme/design';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState(AVATARS[0].id);
  const { createPlayer } = usePlayer();

  const handleStart = () => {
    if (!name.trim()) {
      Alert.alert('Oops!', 'Tell us your hero name!');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Oops!', 'We need your address for 911 practice!');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Oops!', 'What\'s your phone number?');
      return;
    }

    Keyboard.dismiss();
    handleCreatePlayer();
  };

  const handleCreatePlayer = async () => {
    try {
      await createPlayer(name.trim(), selectedAvatarId, address.trim(), phone.trim());
      // Navigation will automatically happen due to hasProfile change
    } catch (error) {
      Alert.alert('Error', 'Failed to create hero profile');
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };



  return (
    <LinearGradient
      colors={['#1E3C72', '#2A5298', '#7F7FD5']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
          keyboardVerticalOffset={0}
        >
          <TouchableWithoutFeedback onPress={dismissKeyboard}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Hero Icon */}
              <View style={styles.heroSection}>
                <Text style={styles.heroIcon}>🦸‍♂️</Text>
                <Text style={styles.title}>BE A STROKE HERO!</Text>
                <Text style={styles.subtitle}>Help save Grandma!</Text>
              </View>

              {/* Avatar Selection */}
              <View style={styles.avatarSection}>
                <Text style={styles.sectionLabel}>Pick Your Hero</Text>
                <View style={styles.avatarRow}>
                  {AVATARS.map((avatar) => (
                    <TouchableOpacity
                      key={avatar.id}
                      style={[
                        styles.avatarButton,
                        selectedAvatarId === avatar.id && styles.avatarButtonSelected,
                      ]}
                      onPress={() => setSelectedAvatarId(avatar.id)}
                    >
                      <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
                      {selectedAvatarId === avatar.id && (
                        <View style={styles.selectedBadge}>
                          <Text style={styles.selectedCheck}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Quick Form */}
              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Your Name</Text>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Hero name"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Address</Text>
                  <TextInput
                    style={styles.input}
                    value={address}
                    onChangeText={setAddress}
                    placeholder="123 Main St"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="555-1234"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    keyboardType="phone-pad"
                    returnKeyType="done"
                    onSubmitEditing={handleStart}
                  />
                </View>

                <View style={styles.tipBox}>
                  <Text style={styles.tipText}>
                    ⚡ Remember this info - you'll need it for 911 practice!
                  </Text>
                </View>
              </View>
            </ScrollView>
          </TouchableWithoutFeedback>

          {/* Start Button - Fixed at bottom */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStart}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#FF6B6B', '#FF4757']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startButtonGradient}
              >
                <View style={styles.startButtonContent}>
                  <Text style={styles.startButtonText}>START!</Text>
                  <RocketIcon size={20} color="#FFFFFF" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  heroSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 20,
  },
  heroIcon: {
    fontSize: 60,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    fontWeight: '600',
  },
  avatarSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFD93D',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 1,
  },
  avatarRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  avatarButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    position: 'relative',
  },
  avatarButtonSelected: {
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderColor: '#FFD93D',
    borderWidth: 3,
  },
  avatarEmoji: {
    fontSize: 28,
  },
  selectedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFD93D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCheck: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1E3C72',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFD93D',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  tipBox: {
    backgroundColor: 'rgba(255, 217, 61, 0.2)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: '#FFD93D',
    marginTop: 8,
  },
  tipText: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '700',
  },
  buttonContainer: {
    padding: 20,
    paddingBottom: 10,
  },
  startButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  startButtonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
});
