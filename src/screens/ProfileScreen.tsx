import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  StatusBar,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import { AVATARS } from '../utils/constants';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { HeroRanksDisplay } from '../components/HeroRanksDisplay';
import { SuperheroAvatar } from '../components/SuperheroAvatar';
import { getSuperheroTitle, getSuperheroProgress } from '../models/SuperheroEquipment';
import { FireIcon, UserIcon, MedalIcon, TrophyIcon, CheckIcon } from '../components/Icons';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { profile, resetProgress } = usePlayer();

  if (!profile) return null;

  const currentAvatar = AVATARS.find((a) => a.id === profile.avatarId) || AVATARS[0];

  const handleChangeAvatar = () => {
    navigation.navigate('AvatarSelection' as never);
  };

  const handleViewEquipment = () => {
    navigation.navigate('EquipmentCollection' as never);
  };

  const handleViewCertificate = () => {
    navigation.navigate('Certificate' as never);
  };

  // Check if all games are completed (certificate earned)
  const hasCompletedAllGames = () => {
    const requiredGames = ['face_detective', 'speech_challenge', 'arms_challenge', 'balance_challenge', 'eyes_challenge', 'time_challenge'];
    return requiredGames.every(game => profile.gameScores[game] !== undefined);
  };

  const hasCertificate = hasCompletedAllGames();

  const handleResetProgress = () => {
    Alert.alert(
      'Reset Progress',
      'Are you sure? This will delete ALL your progress and you\'ll have to start over!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetProgress();
              // Navigation will automatically go to onboarding
            } catch (error) {
              Alert.alert('Error', 'Failed to reset progress');
            }
          },
        },
      ]
    );
  };

  return (
    <LinearGradient colors={Colors.gradients.ocean} style={styles.container}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Hero Profile</Text>
            <Text style={styles.subtitle}>Your stroke hero journey</Text>
          </View>

          {/* Current Avatar with Equipment */}
          <View style={styles.currentAvatarSection}>
            <LinearGradient
              colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.15)']}
              style={styles.avatarCard}
            >
              <SuperheroAvatar
                avatar={currentAvatar}
                equipment={profile.equipment}
                size="medium"
                showEquipmentBadges={false}
                showEquipmentImages={true}
              />
              <Text style={styles.heroName}>{profile.name}</Text>
              <Text style={styles.superheroTitle}>{getSuperheroTitle(profile.equipment)}</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Level</Text>
                  <Text style={styles.statValue}>{profile.currentLevel}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Points</Text>
                  <Text style={styles.statValue}>{profile.totalPoints}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Streak</Text>
                  <View style={styles.streakRow}>
                    <Text style={styles.statValue}>{profile.streakDays}</Text>
                    <FireIcon size={20} color={Colors.accent.orange} />
                  </View>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Superhero Equipment Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Superhero Equipment</Text>
            <TouchableOpacity style={styles.equipmentButton} onPress={handleViewEquipment}>
              <LinearGradient
                colors={['#FFD93D', '#FF6B6B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.equipmentGradient}
              >
                <UserIcon size={36} color={Colors.neutral.white} />
                <View style={styles.equipmentTextContainer}>
                  <Text style={styles.equipmentText}>View Equipment Collection</Text>
                  <Text style={styles.equipmentSubtext}>
                    {profile.equipment.unlockedEquipment.length} / 3 Unlocked • {getSuperheroProgress(profile.equipment)}% Complete
                  </Text>
                </View>
                <Text style={styles.equipmentArrow}>→</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Certificate Section - Only show if earned */}
          {hasCertificate && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Stroke Superhero Certificate</Text>
              <TouchableOpacity style={styles.certificateButton} onPress={handleViewCertificate}>
                <LinearGradient
                  colors={['#FFD700', '#FFA500']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.certificateGradient}
                >
                  <TrophyIcon size={40} color={Colors.neutral.white} />
                  <View style={styles.certificateTextContainer}>
                    <Text style={styles.certificateText}>View Your Certificate</Text>
                    <View style={styles.certificateSubRow}>
                      <CheckIcon size={16} color="rgba(255,255,255,0.9)" />
                      <Text style={styles.certificateSubtext}>
                        BE FAST Training Complete!
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.certificateArrow}>→</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* Hero Ranks Section */}
          <View style={styles.section}>
            <HeroRanksDisplay completedGames={Object.keys(profile.gameScores)} />
          </View>

          {/* Avatar Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Change Your Hero</Text>
            <TouchableOpacity style={styles.changeAvatarButton} onPress={handleChangeAvatar}>
              <LinearGradient
                colors={['#26DE81', '#20BF6B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.changeAvatarGradient}
              >
                <UserIcon size={36} color={Colors.neutral.white} />
                <Text style={styles.changeAvatarText}>Choose New Hero Avatar</Text>
                <Text style={styles.changeAvatarArrow}>→</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Game Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mission Progress</Text>
            <LinearGradient
              colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
              style={styles.statsCard}
            >
              {Object.keys(profile.gameScores).length > 0 ? (
                Object.entries(profile.gameScores).map(([game, score]) => (
                  <View key={game} style={styles.gameStatRow}>
                    <Text style={styles.gameStatName}>{game}</Text>
                    <Text style={styles.gameStatScore}>{score} pts</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noStatsText}>No missions completed yet!</Text>
              )}
            </LinearGradient>
          </View>

          {/* Badges */}
          {profile.badgesEarned.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Badges Earned</Text>
              <View style={styles.badgesContainer}>
                {profile.badgesEarned.map((badge, index) => (
                  <View key={index} style={styles.badge}>
                    <MedalIcon size={18} color={Colors.accent.yellow} />
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Reset Progress */}
          <View style={styles.dangerSection}>
            <TouchableOpacity style={styles.resetButton} onPress={handleResetProgress}>
              <Text style={styles.resetButtonText}>🔄 Reset All Progress</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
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
  scrollContent: {
    paddingBottom: 120, // Space for bottom nav
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize['4xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: Spacing.xs,
    letterSpacing: Typography.letterSpacing.wide,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
  },
  currentAvatarSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  avatarCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatar2DLarge: {
    width: 200,
    height: 200,
    marginBottom: Spacing.base,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.accent.yellow,
    marginBottom: Spacing.base,
  },
  currentAvatarEmoji: {
    fontSize: 56,
  },
  heroName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  superheroTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFD93D',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFD93D',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFD93D',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  changeAvatarButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  changeAvatarGradient: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  changeAvatarText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  changeAvatarArrow: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '900',
  },
  equipmentButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  equipmentGradient: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  equipmentTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  equipmentText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  equipmentSubtext: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  equipmentArrow: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '900',
  },
  certificateButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  certificateGradient: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  certificateTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  certificateText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  certificateSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  certificateSubtext: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  certificateArrow: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '900',
  },
  statsCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  gameStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  gameStatName: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  gameStatScore: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFD93D',
  },
  noStatsText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    paddingVertical: 8,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dangerSection: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  resetButton: {
    backgroundColor: 'rgba(244,67,54,0.3)',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F44336',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bottomSpacer: {
    height: 140, // Extra space for bottom navigation with safe area
  },
});
