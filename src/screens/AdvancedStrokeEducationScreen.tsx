import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Image,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { ArrowLeftIcon, WarningIcon } from '../components/Icons';
import { ADVANCED_STROKE_EDUCATION, AdvancedStrokeInfo } from '../utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type CategoryType = 'all' | 'befast' | 'beyond' | 'differential' | 'posthospital' | 'prevention';

interface CategoryInfo {
  id: CategoryType;
  label: string;
  icon: string;
  color: string;
}

const CATEGORIES: CategoryInfo[] = [
  { id: 'all', label: 'All Topics', icon: '📚', color: Colors.primary[600] },
  { id: 'befast', label: 'BE FAST', icon: '⚡', color: '#FF6B6B' },
  { id: 'beyond', label: 'Beyond BE FAST', icon: '🔍', color: '#4FA3F7' },
  { id: 'differential', label: 'Stroke vs Others', icon: '⚖️', color: '#26DE81' },
  { id: 'posthospital', label: 'After Hospital', icon: '🏥', color: '#FFA502' },
  { id: 'prevention', label: 'Stay Healthy', icon: '🛡️', color: '#AB47BC' },
];

export const AdvancedStrokeEducationScreen: React.FC = () => {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('all');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [expandedImage, setExpandedImage] = useState<{ image: any; caption: string } | null>(null);

  const toggleSection = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const filteredContent = selectedCategory === 'all'
    ? ADVANCED_STROKE_EDUCATION
    : ADVANCED_STROKE_EDUCATION.filter(item => item.category === selectedCategory);

  const renderCategoryPill = (category: CategoryInfo) => {
    const isSelected = selectedCategory === category.id;

    return (
      <TouchableOpacity
        key={category.id}
        onPress={() => {
          setSelectedCategory(category.id);
          setExpandedIndex(null); // Collapse all when changing category
        }}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={
            isSelected
              ? [category.color, category.color]
              : ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']
          }
          style={[styles.categoryPill, isSelected && styles.categoryPillSelected]}
        >
          <Text style={styles.categoryIcon}>{category.icon}</Text>
          <Text style={[
            styles.categoryLabel,
            isSelected && styles.categoryLabelSelected
          ]}>
            {category.label}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderInfoCard = (info: AdvancedStrokeInfo, index: number) => {
    const isExpanded = expandedIndex === index;
    const categoryInfo = CATEGORIES.find(c => c.id === info.category);
    const categoryColor = categoryInfo?.color || Colors.primary[600];

    return (
      <TouchableOpacity
        key={info.id}
        style={styles.card}
        onPress={() => toggleSection(index)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={
            isExpanded
              ? ['rgba(255,255,255,0.98)', 'rgba(255,255,255,0.95)']
              : ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']
          }
          style={styles.cardGradient}
        >
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={[styles.iconContainer, { backgroundColor: categoryColor + '20' }]}>
              <Text style={styles.icon}>{info.icon}</Text>
            </View>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.cardTitle}>{info.title}</Text>
              {selectedCategory === 'all' && (
                <Text style={[styles.categoryBadge, { color: categoryColor }]}>
                  {categoryInfo?.label}
                </Text>
              )}
            </View>
            <Text style={[styles.expandIcon, { color: categoryColor }]}>
              {isExpanded ? '▼' : '▶'}
            </Text>
          </View>

          {/* Content */}
          {isExpanded && (
            <View style={styles.cardContent}>
              <View style={[styles.divider, { backgroundColor: categoryColor + '40' }]} />

              {/* Main Content */}
              <Text style={styles.cardText}>{info.content}</Text>

              {/* Medical Reference Image */}
              {info.image && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setExpandedImage({ image: info.image, caption: info.imageCaption || '' })}
                >
                  <View style={styles.imageContainer}>
                    <Image
                      source={info.image}
                      style={styles.medicalImage}
                      resizeMode="contain"
                    />
                    {info.imageCaption && (
                      <View style={[styles.imageCaptionContainer, { backgroundColor: categoryColor + '10' }]}>
                        <Text style={styles.imageCaptionIcon}>📊</Text>
                        <Text style={styles.imageCaption}>{info.imageCaption}</Text>
                      </View>
                    )}
                    <View style={styles.tapToExpandHint}>
                      <Text style={styles.tapToExpandText}>🔍 Tap to enlarge</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}

              {/* Key Points */}
              {info.keyPoints && info.keyPoints.length > 0 && (
                <View style={styles.keyPointsContainer}>
                  <View style={[styles.keyPointsHeader, { backgroundColor: categoryColor + '15' }]}>
                    <Text style={[styles.keyPointsTitle, { color: categoryColor }]}>
                      🎯 KEY POINTS
                    </Text>
                  </View>
                  {info.keyPoints.map((point, idx) => (
                    <View key={idx} style={styles.keyPointRow}>
                      <View style={[styles.keyPointBullet, { backgroundColor: categoryColor }]} />
                      <Text style={styles.keyPointText}>{point}</Text>
                    </View>
                  ))}
                </View>
              )}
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
            <Text style={styles.headerTitle}>Advanced Education</Text>
            <Text style={styles.headerSubtitle}>Complete Stroke Guide</Text>
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroBadge}>
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.2)']}
              style={styles.heroBadgeGradient}
            >
              <Text style={styles.heroBadgeIcon}>🎓</Text>
            </LinearGradient>
          </View>
          <Text style={styles.heroTitle}>Become an Expert</Text>
          <Text style={styles.heroSubtitle}>
            Brain anatomy, medications, differential diagnosis, recovery & prevention
          </Text>
        </View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
          contentContainerStyle={styles.categoriesContent}
        >
          {CATEGORIES.map(renderCategoryPill)}
        </ScrollView>

        {/* Content Cards */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentHeader}>
            <Text style={styles.contentCount}>
              {filteredContent.length} Topic{filteredContent.length !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.contentSubtext}>
              Tap any card to learn more
            </Text>
          </View>

          {filteredContent.map((info, index) => renderInfoCard(info, index))}

          {/* Emergency Reminder */}
          <View style={styles.emergencyCard}>
            <LinearGradient
              colors={['#FF4757', '#E84118']}
              style={styles.emergencyGradient}
            >
              <WarningIcon size={48} color={Colors.neutral.white} />
              <Text style={styles.emergencyTitle}>
                REMEMBER: CALL 911 IMMEDIATELY
              </Text>
              <Text style={styles.emergencyText}>
                If you see ANY stroke symptoms
              </Text>
              <Text style={styles.emergencySubtext}>
                Time is brain • Don't delay • Professional help saves lives
              </Text>
            </LinearGradient>
          </View>

          {/* Bottom Spacer */}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      </SafeAreaView>

      {/* Full-Screen Image Modal */}
      <Modal
        visible={expandedImage !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setExpandedImage(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setExpandedImage(null)}
        >
          <View style={styles.modalContent}>
            {expandedImage && (
              <>
                <Image
                  source={expandedImage.image}
                  style={styles.expandedImage}
                  resizeMode="contain"
                />
                {expandedImage.caption && (
                  <View style={styles.expandedCaptionContainer}>
                    <Text style={styles.expandedCaption}>{expandedImage.caption}</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setExpandedImage(null)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.7)']}
                    style={styles.closeButtonGradient}
                  >
                    <Text style={styles.closeButtonText}>✕</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>
        </Pressable>
      </Modal>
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
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  heroBadge: {
    width: 70,
    height: 70,
    marginBottom: Spacing.sm,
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
    fontSize: 36,
  },
  heroTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  heroSubtitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  categoriesScroll: {
    maxHeight: 60,
    marginBottom: Spacing.base,
  },
  categoriesContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
    ...Shadows.sm,
  },
  categoryPillSelected: {
    ...Shadows.md,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[700],
  },
  categoryLabelSelected: {
    color: Colors.neutral.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  contentHeader: {
    marginBottom: Spacing.base,
  },
  contentCount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  contentSubtext: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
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
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  icon: {
    fontSize: 24,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral[800],
    marginBottom: 2,
  },
  categoryBadge: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  expandIcon: {
    fontSize: Typography.fontSize.base,
    marginLeft: Spacing.sm,
    fontWeight: Typography.fontWeight.bold,
  },
  divider: {
    height: 2,
    marginVertical: Spacing.base,
    borderRadius: 1,
  },
  cardContent: {
    marginTop: Spacing.sm,
  },
  cardText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
  imageContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.neutral[50],
    ...Shadows.sm,
  },
  medicalImage: {
    width: '100%',
    height: 220,
    backgroundColor: Colors.neutral.white,
  },
  imageCaptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    gap: Spacing.xs,
  },
  imageCaptionIcon: {
    fontSize: 14,
  },
  imageCaption: {
    flex: 1,
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[700],
    fontStyle: 'italic',
    lineHeight: Typography.lineHeight.tight * Typography.fontSize.xs,
  },
  keyPointsContainer: {
    marginTop: Spacing.base,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  keyPointsHeader: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  keyPointsTitle: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    letterSpacing: 1,
  },
  keyPointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  keyPointBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    marginRight: Spacing.sm,
  },
  keyPointText: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[700],
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
  emergencyCard: {
    marginTop: Spacing.xl,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  emergencyGradient: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emergencyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  emergencyText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emergencySubtext: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 40,
  },
  tapToExpandHint: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  tapToExpandText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedImage: {
    width: '100%',
    height: '90%',
  },
  expandedCaptionContainer: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
    width: '100%',
  },
  expandedCaption: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  closeButtonGradient: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral.white,
  },
});
