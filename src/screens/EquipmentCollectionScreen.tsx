import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import {
  SUPERHERO_EQUIPMENT,
  isEquipmentUnlocked,
  isEquipmentFlawless,
  getSuperheroProgress,
  getSuperheroTitle,
  getEquipmentEmoji,
  EquipmentPiece,
} from '../models/SuperheroEquipment';
import { AVATARS } from '../utils/constants';
import { SuperheroAvatar } from '../components/SuperheroAvatar';
import { Colors } from '../theme/design';
import { SparkleIcon, TargetIcon, TrophyIcon } from '../components/Icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const EquipmentCollectionScreen: React.FC = () => {
  const navigation = useNavigation();
  const { profile } = usePlayer();

  if (!profile) return null;

  const avatar = AVATARS.find(a => a.id === profile.avatarId) || AVATARS[0];
  const progress = getSuperheroProgress(profile.equipment);
  const title = getSuperheroTitle(profile.equipment);

  const renderEquipmentIcon = (equipment: EquipmentPiece, unlocked: boolean, flawless: boolean) => {
    if (!unlocked) {
      return <Text style={styles.equipmentIcon}>🔒</Text>;
    }

    // Use SVG icon if available
    if (equipment.IconComponent) {
      const IconComponent = flawless && equipment.FlawlessIconComponent
        ? equipment.FlawlessIconComponent
        : equipment.IconComponent;

      return (
        <View style={styles.svgIconWrapper}>
          <IconComponent size={40} color="#FFFFFF" />
          {flawless && (
            <View style={styles.sparkleOverlay}>
              <SparkleIcon size={20} color="#FFD93D" />
            </View>
          )}
        </View>
      );
    }

    // Fallback to emoji
    const displayEmoji = getEquipmentEmoji(equipment, profile.equipment);
    return <Text style={styles.equipmentIcon}>{displayEmoji}</Text>;
  };

  return (
    <LinearGradient colors={['#1E3C72', '#2A5298']} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Superhero Gear</Text>
          </View>

          {/* Superhero Avatar Display */}
          <View style={styles.avatarSection}>
            <SuperheroAvatar
              avatar={avatar}
              equipment={profile.equipment}
              size="medium"
              showEquipmentBadges={false}
              showEquipmentImages={true}
            />

            <Text style={styles.superheroTitle}>{title}</Text>
            <Text style={styles.progressText}>
              {profile.equipment.unlockedEquipment.length} / {SUPERHERO_EQUIPMENT.length} Equipment Pieces
            </Text>

            {/* Progress Bar */}
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBg}>
                <LinearGradient
                  colors={['#FFD93D', '#FF6B6B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressBarFill, { width: `${progress}%` }]}
                />
              </View>
              <Text style={styles.progressLabel}>{progress}% Complete</Text>
            </View>
          </View>

          {/* Equipment Grid */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>EQUIPMENT COLLECTION</Text>
            <Text style={styles.sectionSubtitle}>Unlock gear by completing BEFAST challenges</Text>
          </View>

          <View style={styles.equipmentGrid}>
            {SUPERHERO_EQUIPMENT.map(equipment => {
              const unlocked = isEquipmentUnlocked(profile.equipment, equipment.id);
              const flawless = isEquipmentFlawless(profile.equipment, equipment.id);

              return (
                <View
                  key={equipment.id}
                  style={[
                    styles.equipmentCard,
                    !unlocked && styles.equipmentCardLocked,
                  ]}
                >
                  <LinearGradient
                    colors={
                      unlocked
                        ? [equipment.color, equipment.color + 'CC']
                        : ['#4A4A4A', '#2A2A2A']
                    }
                    style={styles.equipmentCardGradient}
                  >
                    {/* Status Badge */}
                    {unlocked && flawless && (
                      <View style={styles.flawlessBadge}>
                        <View style={styles.flawlessBadgeContent}>
                          <SparkleIcon size={10} color="#1E3C72" />
                          <Text style={styles.flawlessBadgeText}>FLAWLESS</Text>
                        </View>
                      </View>
                    )}

                    {/* Equipment Icon */}
                    <View style={[styles.equipmentIconContainer, !unlocked && styles.lockedIcon]}>
                      {renderEquipmentIcon(equipment, unlocked, flawless)}
                    </View>

                    {/* Letter Badge */}
                    <View style={styles.letterBadge}>
                      <Text style={styles.letterBadgeText}>{equipment.letter}</Text>
                    </View>

                    {/* Equipment Info */}
                    <Text style={[styles.equipmentName, !unlocked && styles.lockedText]}>
                      {equipment.name}
                    </Text>
                    <Text style={[styles.equipmentDescription, !unlocked && styles.lockedText]}>
                      {unlocked ? equipment.description : 'Not unlocked yet'}
                    </Text>

                    {/* Requirement */}
                    {!unlocked && (
                      <View style={styles.requirementBox}>
                        <Text style={styles.requirementText}>{equipment.regularRequirement}</Text>
                      </View>
                    )}

                    {unlocked && !flawless && (
                      <View style={styles.upgradeHint}>
                        <View style={styles.upgradeHintContent}>
                          <TargetIcon size={12} color="#FFD93D" />
                          <Text style={styles.upgradeHintText}>
                            {equipment.flawlessRequirement}
                          </Text>
                        </View>
                      </View>
                    )}
                  </LinearGradient>
                </View>
              );
            })}
          </View>

          {/* Achievement Info */}
          {profile.equipment.unlockedEquipment.length === SUPERHERO_EQUIPMENT.length && (
            <View style={styles.achievementCard}>
              <LinearGradient
                colors={['#FFD93D', '#FF6B6B']}
                style={styles.achievementGradient}
              >
                <TrophyIcon size={64} color={Colors.neutral.white} />
                <Text style={styles.achievementTitle}>FULL SUPERHERO!</Text>
                <Text style={styles.achievementText}>
                  {profile.equipment.flawlessEquipment.length === SUPERHERO_EQUIPMENT.length
                    ? 'All equipment is FLAWLESS! You are LEGENDARY!'
                    : 'All equipment unlocked! Now earn flawless versions!'}
                </Text>
              </LinearGradient>
            </View>
          )}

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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.neutral.white,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.neutral.white,
    marginLeft: 12,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  superheroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFD93D',
    marginTop: 20,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
  },
  progressBarContainer: {
    width: SCREEN_WIDTH - 80,
    marginTop: 16,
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
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 8,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.neutral.white,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  equipmentGrid: {
    paddingHorizontal: 20,
    gap: 16,
  },
  equipmentCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 4,
  },
  equipmentCardLocked: {
    opacity: 0.7,
  },
  equipmentCardGradient: {
    padding: 20,
    position: 'relative',
  },
  flawlessBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#FFD93D',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  flawlessBadgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  flawlessBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1E3C72',
  },
  equipmentIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  lockedIcon: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  equipmentIcon: {
    fontSize: 40,
  },
  svgIconWrapper: {
    position: 'relative',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sparkleOverlay: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  letterBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letterBadgeText: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.neutral.white,
  },
  equipmentName: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.neutral.white,
    marginBottom: 6,
  },
  equipmentDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  lockedText: {
    color: 'rgba(255,255,255,0.5)',
  },
  requirementBox: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  requirementText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  upgradeHint: {
    backgroundColor: 'rgba(255,217,61,0.2)',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  upgradeHintContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  upgradeHintText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#FFD93D',
  },
  achievementCard: {
    marginHorizontal: 20,
    marginTop: 30,
    borderRadius: 20,
    overflow: 'hidden',
  },
  achievementGradient: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  achievementTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.neutral.white,
    marginBottom: 8,
    textAlign: 'center',
  },
  achievementText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.neutral.white,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 40,
  },
});
