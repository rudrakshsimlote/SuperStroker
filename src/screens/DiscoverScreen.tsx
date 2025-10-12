import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { BE_FAST_INFO } from '../utils/constants';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';

interface BeFastCardProps {
  letter: string;
  title: string;
  description: string;
  emoji: string;
  question: string;
  color: readonly [string, string, ...string[]];
}

const BeFastCard: React.FC<BeFastCardProps> = ({
  letter,
  title,
  description,
  emoji,
  question,
  color,
}) => (
  <View style={styles.card}>
    <LinearGradient colors={color} style={styles.cardGradient}>
      <View style={styles.cardHeader}>
        <View style={styles.letterBadge}>
          <Text style={styles.letterText}>{letter}</Text>
        </View>
        <Text style={styles.emojiLarge}>{emoji}</Text>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>

        <View style={styles.questionBox}>
          <Text style={styles.questionLabel}>ASK:</Text>
          <Text style={styles.questionText}>{question}</Text>
        </View>
      </View>
    </LinearGradient>
  </View>
);

export const DiscoverScreen: React.FC = () => {
  const navigation = useNavigation();

  const beFastItems: BeFastCardProps[] = [
    {
      letter: 'B',
      ...BE_FAST_INFO.B,
      color: ['#FF6B6B', '#FF4757'],
    },
    {
      letter: 'E',
      ...BE_FAST_INFO.E,
      color: ['#4FA3F7', '#3B8ED9'],
    },
    {
      letter: 'F',
      ...BE_FAST_INFO.F,
      color: ['#26DE81', '#20BF6B'],
    },
    {
      letter: 'A',
      ...BE_FAST_INFO.A,
      color: ['#FFA502', '#FF8C00'],
    },
    {
      letter: 'S',
      ...BE_FAST_INFO.S,
      color: ['#AB47BC', '#9C27B0'],
    },
    {
      letter: 'T',
      ...BE_FAST_INFO.T,
      color: ['#FF4757', '#E84118'],
    },
  ];

  return (
    <LinearGradient
      colors={Colors.gradients.ocean}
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
            <View>
              <Text style={styles.title}>Learn BE FAST</Text>
              <Text style={styles.subtitle}>
                Remember these signs to save a life
              </Text>
            </View>
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <LinearGradient
              colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.15)']}
              style={styles.heroGradient}
            >
              <Text style={styles.heroEmoji}>🦸‍♂️</Text>
              <Text style={styles.heroTitle}>Every Second Counts!</Text>
              <Text style={styles.heroText}>
                Stroke is a medical emergency. Knowing the BE FAST signs
                can help you act quickly and save someone's life.
              </Text>
            </LinearGradient>
          </View>

          {/* BE FAST Cards */}
          <View style={styles.cardsContainer}>
            {beFastItems.map((item) => (
              <BeFastCard key={item.letter} {...item} />
            ))}
          </View>

          {/* Section Divider */}
          <View style={styles.sectionDivider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>GO DEEPER</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Advanced Learning Card */}
          <TouchableOpacity
            style={styles.advancedCard}
            onPress={() => navigation.navigate('AdvancedEducation' as never)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#AB47BC', '#9C27B0']}
              style={styles.advancedGradient}
            >
              <View style={styles.advancedHeader}>
                <Text style={styles.advancedIcon}>🎓</Text>
                <View style={styles.advancedTextContainer}>
                  <Text style={styles.advancedTitle}>ADVANCED STROKE EDUCATION</Text>
                  <Text style={styles.advancedBadge}>Beyond BE FAST • 25 Topics</Text>
                </View>
                <Text style={styles.advancedArrow}>▶</Text>
              </View>

              <View style={styles.advancedTopics}>
                <View style={styles.topicPill}>
                  <Text style={styles.topicPillText}>🔍 Stroke vs Seizure vs Migraine</Text>
                </View>
                <View style={styles.topicPill}>
                  <Text style={styles.topicPillText}>🏥 Post-Hospital Recovery</Text>
                </View>
                <View style={styles.topicPill}>
                  <Text style={styles.topicPillText}>🛡️ Preventing Rehospitalization</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Call to Action */}
          <View style={styles.ctaSection}>
            <LinearGradient
              colors={['#FF4757', '#E84118']}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaEmoji}>📞</Text>
              <Text style={styles.ctaTitle}>SEE ANY SIGN?</Text>
              <Text style={styles.ctaText}>Call 911 Immediately!</Text>
              <Text style={styles.ctaSubtext}>
                Don't wait - even if symptoms go away
              </Text>
            </LinearGradient>
          </View>

          {/* Educational Tip */}
          <View style={styles.tipSection}>
            <LinearGradient
              colors={['rgba(255,217,61,0.3)', 'rgba(255,107,107,0.3)']}
              style={styles.tipGradient}
            >
              <Text style={styles.tipIcon}>💡</Text>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>DID YOU KNOW?</Text>
                <Text style={styles.tipText}>
                  Acting FAST and getting to a hospital within 3 hours can
                  greatly reduce long-term disability from stroke.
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
    paddingBottom: Spacing['3xl'],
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
  heroSection: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  heroGradient: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: BorderRadius.xl,
  },
  heroEmoji: {
    fontSize: 56,
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  heroText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  cardsContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
  card: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  cardGradient: {
    padding: Spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  letterBadge: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius['2xl'],
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.md,
  },
  letterText: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
  },
  emojiLarge: {
    fontSize: 48,
  },
  cardContent: {
    gap: Spacing.sm,
  },
  cardTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textTransform: 'uppercase',
    letterSpacing: Typography.letterSpacing.wider,
  },
  cardDescription: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.95)',
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  questionBox: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: BorderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.neutral.white,
  },
  questionLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    color: Colors.accent.yellow,
    marginBottom: Spacing.xs,
    letterSpacing: Typography.letterSpacing.widest,
  },
  questionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
  ctaSection: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  ctaGradient: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  ctaEmoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  ctaTitle: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: Spacing.xs,
    letterSpacing: Typography.letterSpacing.wider,
  },
  ctaText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    marginBottom: Spacing.xs,
  },
  ctaSubtext: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
  },
  tipSection: {
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  tipGradient: {
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.lg,
  },
  tipIcon: {
    fontSize: 32,
  },
  tipContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  tipTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: Colors.accent.yellow,
    letterSpacing: Typography.letterSpacing.widest,
  },
  tipText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
  bottomSpacer: {
    height: 140, // Extra space for bottom navigation with safe area
  },
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
  },
  dividerText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    letterSpacing: 1.5,
    paddingHorizontal: Spacing.sm,
  },
  advancedCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  advancedGradient: {
    padding: Spacing.lg,
  },
  advancedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  advancedIcon: {
    fontSize: 40,
  },
  advancedTextContainer: {
    flex: 1,
  },
  advancedTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  advancedBadge: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: 'rgba(255,255,255,0.8)',
  },
  advancedArrow: {
    fontSize: Typography.fontSize['2xl'],
    color: Colors.neutral.white,
    fontWeight: Typography.fontWeight.bold,
  },
  advancedTopics: {
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  topicPill: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  topicPillText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
  },
});
