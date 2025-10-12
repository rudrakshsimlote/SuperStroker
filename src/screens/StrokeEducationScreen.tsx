import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, LightbulbIcon, WarningIcon } from '../components/Icons';
import { STROKE_EDUCATION, StrokeInfo } from '../utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const StrokeEducationScreen: React.FC = () => {
  const navigation = useNavigation();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const toggleSection = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const renderInfoCard = (info: StrokeInfo, index: number) => {
    const isExpanded = expandedIndex === index;

    return (
      <TouchableOpacity
        key={index}
        style={styles.card}
        onPress={() => toggleSection(index)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={
            isExpanded
              ? ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']
              : ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']
          }
          style={styles.cardGradient}
        >
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{info.icon}</Text>
            </View>
            <Text style={styles.cardTitle}>{info.title}</Text>
            <Text style={styles.expandIcon}>{isExpanded ? '▼' : '▶'}</Text>
          </View>

          {/* Content */}
          {isExpanded && (
            <View style={styles.cardContent}>
              <View style={styles.divider} />
              <Text style={styles.cardText}>{info.content}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={Colors.gradients.primary} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeftIcon size={24} color={Colors.neutral.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Stroke Education</Text>
            <Text style={styles.headerSubtitle}>Learn & Save Lives</Text>
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroBadge}>
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.2)']}
              style={styles.heroBadgeGradient}
            >
              <Text style={styles.heroBadgeIcon}>🦸</Text>
            </LinearGradient>
          </View>
          <Text style={styles.heroTitle}>Knowledge is Power</Text>
          <Text style={styles.heroSubtitle}>
            Learn everything about strokes and how to save lives!
          </Text>
        </View>

        {/* Info Cards */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {STROKE_EDUCATION.map((info, index) => renderInfoCard(info, index))}

          {/* Section Divider */}
          <View style={styles.sectionDivider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ADVANCED TOPICS</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Advanced Learning Button */}
          <TouchableOpacity
            style={styles.advancedButton}
            onPress={() => navigation.navigate('AdvancedEducation' as never)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#4FA3F7', '#3B8ED9']}
              style={styles.advancedButtonGradient}
            >
              <View style={styles.advancedButtonHeader}>
                <Text style={styles.advancedButtonIcon}>🎓</Text>
                <View style={styles.advancedButtonContent}>
                  <Text style={styles.advancedButtonTitle}>EXPERT-LEVEL EDUCATION</Text>
                  <Text style={styles.advancedButtonSubtitle}>25 In-Depth Topics</Text>
                </View>
                <Text style={styles.advancedButtonArrow}>▶</Text>
              </View>

              <View style={styles.advancedButtonDetails}>
                <View style={styles.advancedBullet}>
                  <Text style={styles.bulletIcon}>🔍</Text>
                  <Text style={styles.bulletText}>Learn to tell stroke apart from seizures, migraines, and more</Text>
                </View>
                <View style={styles.advancedBullet}>
                  <Text style={styles.bulletIcon}>🏥</Text>
                  <Text style={styles.bulletText}>Complete post-hospital care and recovery guide</Text>
                </View>
                <View style={styles.advancedBullet}>
                  <Text style={styles.bulletIcon}>🛡️</Text>
                  <Text style={styles.bulletText}>Prevent rehospitalization with proven strategies</Text>
                </View>
                <View style={styles.advancedBullet}>
                  <Text style={styles.bulletIcon}>💊</Text>
                  <Text style={styles.bulletText}>Medication management, nutrition, and daily routines</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <LinearGradient
              colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
              style={styles.footerGradient}
            >
              <LightbulbIcon size={32} color={Colors.book.samHero} />
              <Text style={styles.footerText}>
                Share what you've learned with friends and family. Together, we
                can save lives!
              </Text>
            </LinearGradient>
          </View>

          {/* Emergency Reminder */}
          <View style={styles.emergencyCard}>
            <LinearGradient
              colors={['#FF6B6B', '#FF5252']}
              style={styles.emergencyGradient}
            >
              <WarningIcon size={48} color={Colors.neutral.white} />
              <Text style={styles.emergencyTitle}>
                IF YOU SEE STROKE SIGNS
              </Text>
              <Text style={styles.emergencyText}>Call 911 IMMEDIATELY!</Text>
              <Text style={styles.emergencySubtext}>
                Don't wait • Don't drive • Every second counts
              </Text>
            </LinearGradient>
          </View>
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
  heroSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  heroBadge: {
    width: 80,
    height: 80,
    marginBottom: Spacing.base,
  },
  heroBadgeGradient: {
    flex: 1,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.neutral.white,
    ...Shadows.lg,
  },
  heroBadgeIcon: {
    fontSize: 40,
  },
  heroTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  card: {
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  cardGradient: {
    padding: Spacing.base,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  icon: {
    fontSize: 24,
  },
  cardTitle: {
    flex: 1,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
  },
  expandIcon: {
    fontSize: Typography.fontSize.lg,
    color: Colors.primary[600],
    marginLeft: Spacing.sm,
  },
  divider: {
    height: 2,
    backgroundColor: Colors.neutral[200],
    marginVertical: Spacing.base,
  },
  cardContent: {
    marginTop: Spacing.sm,
  },
  cardText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  footer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.md,
  },
  footerGradient: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[700],
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.base,
  },
  emergencyCard: {
    marginTop: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  emergencyGradient: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emergencyTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  emergencyText: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emergencySubtext: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing['2xl'],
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
  advancedButton: {
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  advancedButtonGradient: {
    padding: Spacing.lg,
  },
  advancedButtonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  advancedButtonIcon: {
    fontSize: 44,
  },
  advancedButtonContent: {
    flex: 1,
  },
  advancedButtonTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  advancedButtonSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: 'rgba(255,255,255,0.85)',
  },
  advancedButtonArrow: {
    fontSize: Typography.fontSize['2xl'],
    color: Colors.neutral.white,
    fontWeight: Typography.fontWeight.bold,
  },
  advancedButtonDetails: {
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  advancedBullet: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  bulletIcon: {
    fontSize: 16,
    marginTop: 2,
  },
  bulletText: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
});
