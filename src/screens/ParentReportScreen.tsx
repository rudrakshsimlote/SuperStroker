import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, TrophyIcon, CheckIcon } from '../components/Icons';

interface GamePerformance {
  name: string;
  letter: string;
  score: number;
  accuracy: number;
  completed: boolean;
  color: string;
}

export const ParentReportScreen: React.FC = () => {
  const navigation = useNavigation();
  const { profile } = usePlayer();

  if (!profile) return null;

  // Calculate performance for each game
  const gamePerformances: GamePerformance[] = [
    {
      name: 'Balance',
      letter: 'B',
      score: profile.gameScores['balance_challenge'] || 0,
      accuracy: calculateAccuracy('balance_challenge'),
      completed: !!profile.gameScores['balance_challenge'],
      color: '#FF6B6B',
    },
    {
      name: 'Eyes',
      letter: 'E',
      score: profile.gameScores['eyes_challenge'] || 0,
      accuracy: calculateAccuracy('eyes_challenge'),
      completed: !!profile.gameScores['eyes_challenge'],
      color: '#4FA3F7',
    },
    {
      name: 'Face',
      letter: 'F',
      score: profile.gameScores['face_detective'] || 0,
      accuracy: calculateAccuracy('face_detective'),
      completed: !!profile.gameScores['face_detective'],
      color: '#26DE81',
    },
    {
      name: 'Arms',
      letter: 'A',
      score: profile.gameScores['arms_challenge'] || 0,
      accuracy: calculateAccuracy('arms_challenge'),
      completed: !!profile.gameScores['arms_challenge'],
      color: '#FFA502',
    },
    {
      name: 'Speech',
      letter: 'S',
      score: profile.gameScores['speech_challenge'] || 0,
      accuracy: calculateAccuracy('speech_challenge'),
      completed: !!profile.gameScores['speech_challenge'],
      color: '#AB47BC',
    },
    {
      name: 'Time',
      letter: 'T',
      score: profile.gameScores['time_challenge'] || 0,
      accuracy: calculateAccuracy('time_challenge'),
      completed: !!profile.gameScores['time_challenge'],
      color: '#FFCA28',
    },
  ];

  function calculateAccuracy(gameType: string): number {
    // This would ideally come from stored game results
    // For now, calculate based on score (simplified)
    const score = profile?.gameScores[gameType] || 0;
    return Math.min(100, Math.round((score / 100) * 100));
  }

  const bestPerformance = gamePerformances.reduce((best, current) =>
    current.accuracy > best.accuracy ? current : best
  , gamePerformances[0]);

  const needsImprovement = gamePerformances.filter(g => g.accuracy < 70 && g.completed);

  const handleShare = async () => {
    const completedCount = gamePerformances.filter(g => g.completed).length;
    const avgAccuracy = Math.round(
      gamePerformances.reduce((sum, g) => sum + g.accuracy, 0) / gamePerformances.length
    );

    try {
      await Share.share({
        message: `${profile.name}'s BE FAST Training Report:\n✅ Completed ${completedCount}/6 missions\n📊 Average Accuracy: ${avgAccuracy}%\n🏆 Best Performance: ${bestPerformance.name} (${bestPerformance.accuracy}%)\n\nHelping kids become Stroke Superheroes! 🦸`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <LinearGradient colors={Colors.gradients.ocean} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <ArrowLeftIcon size={24} color={Colors.neutral.white} />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Parent Report</Text>
              <Text style={styles.headerSubtitle}>{profile.name}'s Progress</Text>
            </View>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Text style={styles.shareIcon}>📤</Text>
            </TouchableOpacity>
          </View>

          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <LinearGradient
              colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
              style={styles.summaryGradient}
            >
              <View style={styles.summaryHeader}>
                <TrophyIcon size={32} color={Colors.book.samHero} />
                <Text style={styles.summaryTitle}>Training Summary</Text>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{profile.totalPoints}</Text>
                  <Text style={styles.statLabel}>Total Points</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{profile.currentLevel}</Text>
                  <Text style={styles.statLabel}>Level</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>
                    {gamePerformances.filter(g => g.completed).length}/6
                  </Text>
                  <Text style={styles.statLabel}>Completed</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Best Performance */}
          {bestPerformance.completed && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🏆 Best Performance</Text>
              <View style={styles.performanceCard}>
                <LinearGradient
                  colors={[bestPerformance.color, bestPerformance.color]}
                  style={styles.performanceGradient}
                >
                  <View style={styles.performanceHeader}>
                    <View style={styles.performanceBadge}>
                      <Text style={styles.performanceLetter}>{bestPerformance.letter}</Text>
                    </View>
                    <View style={styles.performanceInfo}>
                      <Text style={styles.performanceName}>{bestPerformance.name}</Text>
                      <Text style={styles.performanceAccuracy}>{bestPerformance.accuracy}% Accuracy</Text>
                    </View>
                    <CheckIcon size={32} color={Colors.neutral.white} />
                  </View>
                  <View style={styles.progressBarContainer}>
                    <View
                      style={[
                        styles.progressBar,
                        { width: `${bestPerformance.accuracy}%` },
                      ]}
                    />
                  </View>
                </LinearGradient>
              </View>
            </View>
          )}

          {/* All Performances */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📊 Detailed Performance</Text>
            {gamePerformances.map((game) => (
              <View key={game.letter} style={styles.gameCard}>
                <LinearGradient
                  colors={
                    game.completed
                      ? ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']
                      : ['rgba(200,200,200,0.5)', 'rgba(180,180,180,0.4)']
                  }
                  style={styles.gameGradient}
                >
                  <View style={styles.gameHeader}>
                    <View style={[styles.gameBadge, { backgroundColor: game.color }]}>
                      <Text style={styles.gameLetter}>{game.letter}</Text>
                    </View>
                    <View style={styles.gameInfo}>
                      <Text style={styles.gameName}>{game.name}</Text>
                      {game.completed ? (
                        <Text style={styles.gameScore}>
                          Score: {game.score} pts | Accuracy: {game.accuracy}%
                        </Text>
                      ) : (
                        <Text style={styles.gameIncomplete}>Not completed yet</Text>
                      )}
                    </View>
                    {game.completed && (
                      <CheckIcon size={24} color={Colors.success} />
                    )}
                  </View>
                  {game.completed && (
                    <View style={styles.progressBarContainer}>
                      <View
                        style={[
                          styles.progressBar,
                          { width: `${game.accuracy}%`, backgroundColor: game.color },
                        ]}
                      />
                    </View>
                  )}
                </LinearGradient>
              </View>
            ))}
          </View>

          {/* Recommendations */}
          {needsImprovement.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>💡 Areas to Practice</Text>
              <View style={styles.recommendationCard}>
                <LinearGradient
                  colors={['rgba(255,217,61,0.3)', 'rgba(255,217,61,0.2)']}
                  style={styles.recommendationGradient}
                >
                  {needsImprovement.map((game) => (
                    <Text key={game.letter} style={styles.recommendationText}>
                      • Practice {game.name} ({game.letter}) - {game.accuracy}% accuracy
                    </Text>
                  ))}
                </LinearGradient>
              </View>
            </View>
          )}

          {/* Educational Notes */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📚 For Parents</Text>
            <View style={styles.notesCard}>
              <LinearGradient
                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
                style={styles.notesGradient}
              >
                <Text style={styles.notesTitle}>What is BE FAST?</Text>
                <Text style={styles.notesText}>
                  BE FAST is a mnemonic to help recognize stroke symptoms:
                </Text>
                <Text style={styles.notesBullet}>• B - Balance: Sudden dizziness</Text>
                <Text style={styles.notesBullet}>• E - Eyes: Vision problems</Text>
                <Text style={styles.notesBullet}>• F - Face: Facial drooping</Text>
                <Text style={styles.notesBullet}>• A - Arms: Arm weakness</Text>
                <Text style={styles.notesBullet}>• S - Speech: Slurred speech</Text>
                <Text style={styles.notesBullet}>• T - Time: Call 911 immediately</Text>
                <View style={styles.notesHighlight}>
                  <Text style={styles.notesHighlightText}>
                    ⚠️ If you see ANY of these signs, call 911 right away. Time is critical!
                  </Text>
                </View>
              </LinearGradient>
            </View>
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
    paddingBottom: Spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  shareButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareIcon: {
    fontSize: 20,
  },
  summaryCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  summaryGradient: {
    padding: Spacing.lg,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  summaryTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
  },
  statValue: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.book.samHero,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
    marginTop: Spacing.xs,
  },
  section: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: Spacing.md,
  },
  performanceCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  performanceGradient: {
    padding: Spacing.base,
  },
  performanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  performanceBadge: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  performanceLetter: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  performanceInfo: {
    flex: 1,
  },
  performanceName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  performanceAccuracy: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: BorderRadius.full,
  },
  gameCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  gameGradient: {
    padding: Spacing.base,
  },
  gameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },
  gameBadge: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameLetter: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
  },
  gameScore: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
  },
  gameIncomplete: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[500],
    fontStyle: 'italic',
  },
  recommendationCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  recommendationGradient: {
    padding: Spacing.base,
    borderWidth: 2,
    borderColor: Colors.accent.yellow,
  },
  recommendationText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    marginVertical: 4,
  },
  notesCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  notesGradient: {
    padding: Spacing.base,
  },
  notesTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
    marginBottom: Spacing.xs,
  },
  notesText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
    marginBottom: Spacing.sm,
  },
  notesBullet: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[700],
    marginVertical: 2,
  },
  notesHighlight: {
    backgroundColor: Colors.warning + '20',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginTop: Spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  notesHighlightText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[800],
  },
  bottomSpacer: {
    height: Spacing['3xl'],
  },
});
