import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import { AVATARS, STORY_SCENES } from '../utils/constants';
import { getProgressToNextLevel } from '../models/PlayerProfile';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { AudioNarrationService } from '../services/AudioNarrationService';
import { getSuperheroProgress, getSuperheroTitle, SUPERHERO_EQUIPMENT, getEquipmentByLetter } from '../models/SuperheroEquipment';
import { SuperheroAvatar } from '../components/SuperheroAvatar';
import {
  BalanceIcon,
  EyeIcon,
  FaceIcon,
  ArmIcon,
  SpeechIcon,
  PhoneIcon,
  PlayIcon,
  FireIcon,
  TrophyIcon,
  BookIcon,
  GameControllerIcon,
} from '../components/Icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface GameCardProps {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ size: number; color: string }>;
  colors: readonly [string, string, ...string[]];
  onPress: () => void;
}

const GameCard: React.FC<GameCardProps> = ({ title, subtitle, icon: Icon, colors, onPress }) => (
  <TouchableOpacity
    style={styles.gameCard}
    onPress={onPress}
    activeOpacity={0.9}
  >
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gameCardGradient}
    >
      <View style={styles.gameIconContainer}>
        <Icon size={32} color={Colors.neutral.white} />
      </View>
      <View style={styles.gameTextContainer}>
        <Text style={styles.gameTitle}>{title}</Text>
        <Text style={styles.gameSubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.playButton}>
        <PlayIcon size={20} color={Colors.neutral.white} />
      </View>
    </LinearGradient>
  </TouchableOpacity>
);

interface GameHubScreenProps {
  onNavigateToProfile?: () => void;
}

export const GameHubScreen: React.FC<GameHubScreenProps> = ({ onNavigateToProfile }) => {
  const { profile } = usePlayer();
  const navigation = useNavigation();

  if (!profile) return null;

  const avatar = AVATARS.find((a) => a.id === profile.avatarId) || AVATARS[0];
  const progressToNext = getProgressToNextLevel(profile.totalPoints);
  const superheroProgress = getSuperheroProgress(profile.equipment);
  const superheroTitle = getSuperheroTitle(profile.equipment);

  const handleGamePress = (screenName: string, letter?: string) => {
    // Show story intro before launching game
    if (letter && STORY_SCENES[letter]) {
      // @ts-expect-error - Navigation params are correctly typed at runtime
      navigation.navigate('StoryIntro', {
        scene: STORY_SCENES[letter],
        gameScreen: screenName,
      });
    } else {
      navigation.navigate(screenName as never);
    }
  };

  const handleProfilePress = () => {
    if (onNavigateToProfile) {
      onNavigateToProfile();
    }
  };

  const handlePointsPress = () => {
    if (onNavigateToProfile) {
      onNavigateToProfile();
    }
  };

  return (
    <LinearGradient
      colors={['#1E3C72', '#2A5298']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.profileSection} onPress={handleProfilePress} activeOpacity={0.7}>
              <SuperheroAvatar
                avatar={avatar}
                equipment={profile.equipment}
                size="small"
                showEquipmentBadges={false}
                showEquipmentImages={true}
              />
              <View style={styles.nameSection}>
                <Text style={styles.greetingText}>HERO</Text>
                <Text style={styles.nameText} numberOfLines={1} ellipsizeMode="tail">
                  {profile.name}
                </Text>
                <Text style={styles.superheroStatusText} numberOfLines={1} ellipsizeMode="tail">
                  {superheroTitle}
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.pointsBadge} onPress={handlePointsPress} activeOpacity={0.7}>
              <TrophyIcon size={20} color={Colors.accent.yellow} />
              <Text style={styles.pointsText}>{profile.totalPoints}</Text>
            </TouchableOpacity>
          </View>

          {/* Progress Card */}
          <View style={styles.progressCard}>
            <LinearGradient
              colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
              style={styles.progressCardGradient}
            >
              <View style={styles.progressHeader}>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>LVL {profile.currentLevel}</Text>
                </View>
                <View style={styles.streakContainer}>
                  <FireIcon size={18} color={Colors.accent.orange} />
                  <Text style={styles.streakText}>{profile.streakDays} Days</Text>
                </View>
              </View>
              <View style={styles.progressBarSection}>
                <View style={styles.progressBarBg}>
                  <LinearGradient
                    colors={['#FFD93D', '#FF6B6B']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.progressBarFill, { width: `${progressToNext}%` }]}
                  />
                </View>
                <Text style={styles.progressLabel}>
                  {100 - progressToNext} pts to Level {profile.currentLevel + 1}
                </Text>
              </View>

              {/* Superhero Progress */}
              <View style={styles.superheroProgressSection}>
                <View style={styles.superheroProgressHeader}>
                  <Text style={styles.superheroProgressLabel}>Superhero Equipment</Text>
                  <Text style={styles.superheroProgressValue}>
                    {profile.equipment.unlockedEquipment.length} / {SUPERHERO_EQUIPMENT.length}
                  </Text>
                </View>
                <View style={styles.progressBarBg}>
                  <LinearGradient
                    colors={['#4ECDC4', '#45B7D1']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.progressBarFill, { width: `${superheroProgress}%` }]}
                  />
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Story Mode Button */}
          <TouchableOpacity
            style={styles.storyModeButton}
            onPress={() => navigation.navigate('RPGStory' as never)}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={['#FF6B6B', '#4ECDC4', '#45B7D1'] as readonly [string, string, ...string[]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.storyModeGradient}
            >
              <View style={styles.storyModeIconContainer}>
                <BookIcon size={40} color={Colors.neutral.white} />
              </View>
              <View style={styles.storyModeTextContainer}>
                <View style={styles.storyModeTitleRow}>
                  <GameControllerIcon size={20} color={Colors.neutral.white} />
                  <Text style={styles.storyModeTitle}>STORY MODE</Text>
                </View>
                <Text style={styles.storyModeSubtitle}>Play the complete animated adventure!</Text>
              </View>
              <PlayIcon size={32} color={Colors.neutral.white} />
            </LinearGradient>
          </TouchableOpacity>

          {/* Section Title */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>HERO MISSIONS</Text>
            <Text style={styles.sectionSubtitle}>Master the BE FAST signs</Text>
          </View>

          {/* Game Cards */}
          <View style={styles.gamesGrid}>
            <GameCard
              title="B - BALANCE"
              subtitle="Keep Grandma steady"
              icon={BalanceIcon}
              colors={['#FF6B6B', '#FF4757'] as readonly [string, string, ...string[]]}
              onPress={() => handleGamePress('BalanceChallenge', 'B')}
            />

            <GameCard
              title="E - EYES"
              subtitle="Spot vision problems"
              icon={EyeIcon}
              colors={['#4FA3F7', '#3B8ED9'] as readonly [string, string, ...string[]]}
              onPress={() => handleGamePress('EyesChallenge', 'E')}
            />

            <GameCard
              title="F - FACE"
              subtitle="Find the drooping"
              icon={FaceIcon}
              colors={['#26DE81', '#20BF6B'] as readonly [string, string, ...string[]]}
              onPress={() => handleGamePress('FaceDetective', 'F')}
            />

            <GameCard
              title="A - ARMS"
              subtitle="Test the strength"
              icon={ArmIcon}
              colors={['#FFA502', '#FF8C00'] as readonly [string, string, ...string[]]}
              onPress={() => handleGamePress('ArmsChallenge', 'A')}
            />

            <GameCard
              title="S - SPEECH"
              subtitle="Listen carefully"
              icon={SpeechIcon}
              colors={['#AB47BC', '#9C27B0'] as readonly [string, string, ...string[]]}
              onPress={() => handleGamePress('SpeechChallenge', 'S')}
            />

            <GameCard
              title="T - TIME"
              subtitle="Call 911 fast!"
              icon={PhoneIcon}
              colors={['#FFCA28', '#FFB300'] as readonly [string, string, ...string[]]}
              onPress={() => handleGamePress('FindThePhone', 'T')}
            />
          </View>

          {/* Hero Tip */}
          <View style={styles.heroTip}>
            <LinearGradient
              colors={['rgba(255,217,61,0.3)', 'rgba(255,107,107,0.3)']}
              style={styles.heroTipGradient}
            >
              <View style={styles.heroTipIconContainer}>
                <TrophyIcon size={28} color={Colors.accent.yellow} />
              </View>
              <View style={styles.heroTipTextContainer}>
                <Text style={styles.heroTipTitle}>HERO TIP</Text>
                <Text style={styles.heroTipText}>
                  Every second counts! Fast action saves lives during a stroke.
                </Text>
              </View>
            </LinearGradient>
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
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1, // Take available space but don't overflow
    marginRight: 12, // Space before points badge
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar2DImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 3,
    borderColor: '#FFD93D',
  },
  avatarGlowRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'rgba(255,217,61,0.3)',
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFD93D',
  },
  avatarEmoji: {
    fontSize: 32,
  },
  nameSection: {
    gap: 2,
    flex: 1, // Allow text to shrink and wrap
    minWidth: 0, // Allow flex to shrink below content size
  },
  greetingText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFD93D',
    letterSpacing: 1,
  },
  nameText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    flexShrink: 1, // Allow text to shrink if needed
  },
  superheroStatusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFD93D',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flexShrink: 1, // Allow text to shrink if needed
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 6,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    flexShrink: 0, // Don't shrink points badge
  },
  pointsText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  progressCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  progressCardGradient: {
    padding: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelBadge: {
    backgroundColor: '#FFD93D',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  levelText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E3C72',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  progressBarSection: {
    gap: 8,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
  },
  superheroProgressSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  superheroProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  superheroProgressLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4ECDC4',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  superheroProgressValue: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  gamesGrid: {
    paddingHorizontal: 20,
    gap: 14,
  },
  gameCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  gameCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  gameIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameTextContainer: {
    flex: 1,
    gap: 4,
  },
  gameTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  gameSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTip: {
    marginHorizontal: 20,
    marginTop: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  heroTipGradient: {
    flexDirection: 'row',
    padding: 18,
    gap: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    alignItems: 'center',
  },
  heroTipIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTipTextContainer: {
    flex: 1,
    gap: 4,
  },
  heroTipTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFD93D',
    letterSpacing: 1,
  },
  heroTipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  bottomSpacer: {
    height: 140, // Extra space for bottom navigation with safe area
  },
  storyModeButton: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  storyModeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  storyModeIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyModeTextContainer: {
    flex: 1,
    gap: 4,
  },
  storyModeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  storyModeTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  storyModeSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
  },
});
