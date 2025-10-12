import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HERO_RANKS } from '../utils/constants';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { CheckIcon, PartyIcon } from './Icons';

interface HeroRanksDisplayProps {
  completedGames: string[];
}

export const HeroRanksDisplay: React.FC<HeroRanksDisplayProps> = ({ completedGames }) => {
  const isRankCompleted = (rankId: string) => {
    if (rankId === 'stroke_superhero') {
      // Check if all other ranks are completed
      return HERO_RANKS.slice(0, -1).every(rank =>
        completedGames.includes(rank.id) || isGameTypeCompleted(rank.letter)
      );
    }
    return completedGames.includes(rankId) || isGameTypeCompleted(getRankLetter(rankId));
  };

  const getRankLetter = (rankId: string): string => {
    const rank = HERO_RANKS.find(r => r.id === rankId);
    return rank?.letter || '';
  };

  const isGameTypeCompleted = (letter: string): boolean => {
    const gameTypeMap: Record<string, string> = {
      'B': 'balance_challenge',
      'E': 'eyes_challenge',
      'F': 'face_detective',
      'A': 'arms_challenge',
      'S': 'speech_challenge',
      'T': 'time_challenge',
    };
    return completedGames.includes(gameTypeMap[letter] || '');
  };

  const completedCount = HERO_RANKS.filter(rank => isRankCompleted(rank.id)).length;
  const progressPercentage = (completedCount / HERO_RANKS.length) * 100;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hero Ranks</Text>
        <Text style={styles.headerSubtitle}>
          {completedCount} / {HERO_RANKS.length} Completed
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <LinearGradient
            colors={[Colors.book.samHero, Colors.accent.yellow]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressFill, { width: `${progressPercentage}%` }]}
          />
        </View>
      </View>

      {/* Ranks List */}
      <ScrollView
        style={styles.ranksList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.ranksContent}
      >
        {HERO_RANKS.map((rank, index) => {
          const completed = isRankCompleted(rank.id);
          const isSuperhero = rank.id === 'stroke_superhero';

          return (
            <View
              key={rank.id}
              style={[
                styles.rankCard,
                isSuperhero && styles.superheroCard,
              ]}
            >
              <LinearGradient
                colors={
                  completed
                    ? [rank.color, rank.color]
                    : ['rgba(200,200,200,0.3)', 'rgba(180,180,180,0.3)']
                }
                style={styles.rankGradient}
              >
                {/* Rank Icon */}
                <View
                  style={[
                    styles.rankIconContainer,
                    completed && styles.completedIconContainer,
                    isSuperhero && styles.superheroIconContainer,
                  ]}
                >
                  <Text style={styles.rankIcon}>{rank.icon}</Text>
                  {completed && (
                    <View style={styles.checkBadge}>
                      <CheckIcon size={16} color={Colors.neutral.white} />
                    </View>
                  )}
                </View>

                {/* Rank Info */}
                <View style={styles.rankInfo}>
                  <Text
                    style={[
                      styles.rankTitle,
                      !completed && styles.inactiveText,
                      isSuperhero && styles.superheroTitle,
                    ]}
                  >
                    {rank.title}
                  </Text>
                  <Text
                    style={[
                      styles.rankDescription,
                      !completed && styles.inactiveText,
                    ]}
                  >
                    {rank.description}
                  </Text>
                  <Text
                    style={[
                      styles.rankRequirement,
                      !completed && styles.inactiveText,
                    ]}
                  >
                    {completed ? '✓ Completed!' : rank.requirement}
                  </Text>
                </View>

                {/* Letter Badge */}
                {!isSuperhero && (
                  <View
                    style={[
                      styles.letterBadge,
                      completed && styles.completedLetterBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.letterText,
                        completed && styles.completedLetterText,
                      ]}
                    >
                      {rank.letter}
                    </Text>
                  </View>
                )}
              </LinearGradient>
            </View>
          );
        })}
      </ScrollView>

      {/* Motivation Message */}
      {completedCount === HERO_RANKS.length && (
        <View style={styles.celebrationBanner}>
          <LinearGradient
            colors={[Colors.book.samHero, Colors.accent.orange]}
            style={styles.celebrationGradient}
          >
            <View style={styles.celebrationIconContainer}>
              <PartyIcon size={48} color={Colors.neutral.white} />
            </View>
            <Text style={styles.celebrationText}>
              YOU'RE A STROKE SUPERHERO!
            </Text>
            <Text style={styles.celebrationSubtext}>
              You can save lives with BE FAST!
            </Text>
          </LinearGradient>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: Spacing.base,
  },
  headerTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
  },
  progressContainer: {
    marginBottom: Spacing.lg,
  },
  progressBar: {
    height: 12,
    backgroundColor: Colors.neutral[200],
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  ranksList: {
    flex: 1,
  },
  ranksContent: {
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  rankCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  superheroCard: {
    ...Shadows.xl,
  },
  rankGradient: {
    flexDirection: 'row',
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.md,
  },
  rankIconContainer: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  completedIconContainer: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  superheroIconContainer: {
    width: 70,
    height: 70,
    borderWidth: 3,
    borderColor: Colors.neutral.white,
  },
  rankIcon: {
    fontSize: 32,
  },
  checkBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.success,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.neutral.white,
  },
  rankInfo: {
    flex: 1,
  },
  rankTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: 2,
  },
  superheroTitle: {
    fontSize: Typography.fontSize.xl,
  },
  rankDescription: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    opacity: 0.9,
    marginBottom: Spacing.xs,
  },
  rankRequirement: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral.white,
    opacity: 0.8,
    fontStyle: 'italic',
  },
  inactiveText: {
    color: Colors.neutral[500],
  },
  letterBadge: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedLetterBadge: {
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  letterText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[400],
  },
  completedLetterText: {
    color: Colors.neutral.white,
  },
  celebrationBanner: {
    marginTop: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  celebrationGradient: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  celebrationIconContainer: {
    marginBottom: Spacing.sm,
  },
  celebrationText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  celebrationSubtext: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    textAlign: 'center',
    opacity: 0.9,
  },
});
