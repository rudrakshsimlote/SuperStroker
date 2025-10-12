import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  StatusBar,
  Animated,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usePlayer } from '../context/PlayerContext';

// Optional haptics - safely import
let Haptics: any = null;
try {
  Haptics = require('expo-haptics');
} catch (e) {
  console.log('Haptics not available');
}
import { AVATARS } from '../utils/constants';
import { ArrowLeftIcon } from '../components/Icons';
import { Colors } from '../theme/design';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PAGE_WIDTH = SCREEN_WIDTH;

interface AvatarSelectionScreenProps {
  onSelect?: (avatarId: string) => void;
  showBackButton?: boolean;
}

export const AvatarSelectionScreen: React.FC<AvatarSelectionScreenProps> = ({
  onSelect,
  showBackButton = true,
}) => {
  const navigation = useNavigation();
  const { changeAvatar, profile } = usePlayer();

  // Reorder avatars to show current avatar first
  const orderedAvatars = React.useMemo(() => {
    if (!profile?.avatarId) return AVATARS;

    const currentIndex = AVATARS.findIndex((a) => a.id === profile.avatarId);
    if (currentIndex <= 0) return AVATARS;

    // Move current avatar to front
    const reordered = [...AVATARS];
    const [currentAvatar] = reordered.splice(currentIndex, 1);
    reordered.unshift(currentAvatar);
    return reordered;
  }, [profile?.avatarId]);

  const [selectedIndex, setSelectedIndex] = useState(0); // Always start at index 0 (current avatar)
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Animation values for each character position (fixed length based on total avatars)
  const characterAnimations = useRef(
    AVATARS.map(() => ({
      scale: new Animated.Value(0.8),
      opacity: new Animated.Value(0),
      glowPulse: new Animated.Value(1),
    }))
  ).current;

  // Animate selected character entrance
  useEffect(() => {
    const currentAnim = characterAnimations[selectedIndex];

    // Entrance animation
    Animated.parallel([
      Animated.spring(currentAnim.scale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(currentAnim.opacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulsing glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(currentAnim.glowPulse, {
          toValue: 1.15,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(currentAnim.glowPulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Haptic feedback
    Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Light);
  }, [selectedIndex]);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const handleMomentumScrollEnd = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / PAGE_WIDTH);
    if (index !== selectedIndex) {
      setSelectedIndex(index);
      Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const scrollToIndex = (index: number) => {
    scrollViewRef.current?.scrollTo({
      x: index * PAGE_WIDTH,
      animated: true,
    });
    setSelectedIndex(index);
    Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSelectAvatar = async () => {
    // Button press animation
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Heavy);

    const selectedAvatar = orderedAvatars[selectedIndex];
    if (onSelect) {
      onSelect(selectedAvatar.id);
    } else if (profile) {
      await changeAvatar(selectedAvatar.id);
      navigation.goBack();
    }
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  // Parallax background colors
  const backgroundColor = scrollX.interpolate({
    inputRange: orderedAvatars.map((_, i) => i * PAGE_WIDTH),
    outputRange: orderedAvatars.map((avatar) => avatar.color + '40'),
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor }]} />
      <LinearGradient
        colors={['rgba(30, 60, 114, 0.9)', 'rgba(42, 82, 152, 0.85)', 'rgba(127, 127, 213, 0.8)']}
        style={StyleSheet.absoluteFill}
      />

      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          {showBackButton && (
            <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
              <ArrowLeftIcon size={24} color={Colors.neutral.white} />
            </TouchableOpacity>
          )}
          <View style={styles.titleContainer}>
            <Text style={styles.title}>CHOOSE YOUR HERO</Text>
            <View style={styles.titleUnderline} />
          </View>
        </View>

        {/* Character Carousel */}
        <View style={styles.characterScrollContainer}>
          <Animated.ScrollView
            ref={scrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            onScroll={handleScroll}
            onMomentumScrollEnd={handleMomentumScrollEnd}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContainer}
          >
            {orderedAvatars.map((avatar, index) => {
              const inputRange = [
                (index - 1) * PAGE_WIDTH,
                index * PAGE_WIDTH,
                (index + 1) * PAGE_WIDTH,
              ];

              const scale = scrollX.interpolate({
                inputRange,
                outputRange: [0.8, 1, 0.8],
                extrapolate: 'clamp',
              });

              const opacity = scrollX.interpolate({
                inputRange,
                outputRange: [0.3, 1, 0.3],
                extrapolate: 'clamp',
              });

              const translateY = scrollX.interpolate({
                inputRange,
                outputRange: [80, -40, 80],
                extrapolate: 'clamp',
              });

              const isSelected = selectedIndex === index;
              const anim = characterAnimations[index];

              return (
                <View key={avatar.id} style={styles.characterPage}>
                  <Animated.View
                    style={[
                      styles.characterCard,
                      {
                        transform: [{ scale }, { translateY }],
                        opacity,
                      },
                    ]}
                  >
                    {/* Subtle spotlight effect - much lighter */}
                    {isSelected && (
                      <View style={styles.spotlightContainer}>
                        <LinearGradient
                          colors={[
                            `${avatar.color}15`,
                            `${avatar.color}08`,
                            'transparent',
                          ]}
                          style={styles.spotlight}
                        />
                      </View>
                    )}

                    {/* Character Image with Glow */}
                    <Animated.View
                      style={[
                        styles.characterImageContainer,
                        isSelected && {
                          transform: [{ scale: anim.glowPulse }],
                        },
                      ]}
                    >
                      <Animated.View
                        style={[
                          styles.glowContainer,
                          isSelected && {
                            shadowColor: avatar.color,
                            shadowOffset: { width: 0, height: 0 },
                            shadowOpacity: 0.8,
                            shadowRadius: 40,
                          },
                        ]}
                      >
                        {avatar.image2DUrl ? (
                          <Image
                            source={typeof avatar.image2DUrl === 'string' ? { uri: avatar.image2DUrl } : avatar.image2DUrl}
                            style={styles.characterImage}
                            resizeMode="contain"
                          />
                        ) : (
                          <Text style={styles.emojiLarge}>{avatar.emoji}</Text>
                        )}
                      </Animated.View>
                    </Animated.View>

                    {/* Character Info */}
                    <Animated.View
                      style={[
                        styles.characterInfo,
                        {
                          opacity: scrollX.interpolate({
                            inputRange,
                            outputRange: [0, 1, 0],
                            extrapolate: 'clamp',
                          }),
                        },
                      ]}
                    >
                      <LinearGradient
                        colors={[
                          'transparent',
                          'rgba(0,0,0,0.2)',
                          'rgba(0,0,0,0.35)',
                        ]}
                        style={styles.infoGradient}
                      >
                        <View style={styles.nameContainer}>
                          <Text style={styles.characterName}>{avatar.name}</Text>
                          {avatar.description && (
                            <Text style={styles.characterDescription}>
                              {avatar.description}
                            </Text>
                          )}
                        </View>

                        {/* Hero Badge */}
                        <View style={[styles.heroBadge, { backgroundColor: avatar.color }]}>
                          <Text style={styles.heroBadgeText}>HERO</Text>
                        </View>
                      </LinearGradient>
                    </Animated.View>
                  </Animated.View>
                </View>
              );
            })}
          </Animated.ScrollView>
        </View>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          {/* Enhanced Pagination */}
          <View style={styles.paginationContainer}>
            {orderedAvatars.map((avatar, index) => {
              const isSelected = selectedIndex === index;
              const dotScaleY = scrollX.interpolate({
                inputRange: [
                  (index - 1) * PAGE_WIDTH,
                  index * PAGE_WIDTH,
                  (index + 1) * PAGE_WIDTH,
                ],
                outputRange: [1, 1.4, 1],
                extrapolate: 'clamp',
              });

              const dotScaleX = scrollX.interpolate({
                inputRange: [
                  (index - 1) * PAGE_WIDTH,
                  index * PAGE_WIDTH,
                  (index + 1) * PAGE_WIDTH,
                ],
                outputRange: [1, 3.6, 1],
                extrapolate: 'clamp',
              });

              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => scrollToIndex(index)}
                  activeOpacity={0.7}
                >
                  <Animated.View
                    style={[
                      styles.paginationDot,
                      isSelected && [
                        styles.paginationDotActive,
                        { backgroundColor: avatar.color },
                      ],
                      { transform: [{ scaleX: dotScaleX }, { scaleY: dotScaleY }] },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Enhanced Select Button */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              style={styles.selectButton}
              onPress={handleSelectAvatar}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={[orderedAvatars[selectedIndex].color, `${orderedAvatars[selectedIndex].color}DD`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.selectButtonGradient}
              >
                <View style={styles.buttonContent}>
                  <Text style={styles.selectButtonText}>SELECT HERO</Text>
                  <View style={styles.buttonArrow}>
                    <Text style={styles.arrowText}>→</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 24,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 8,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    zIndex: 10,
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  titleUnderline: {
    width: 60,
    height: 4,
    backgroundColor: '#FFD93D',
    borderRadius: 2,
    marginTop: 8,
  },
  characterScrollContainer: {
    flex: 1,
  },
  scrollContainer: {
    alignItems: 'center',
  },
  characterPage: {
    width: PAGE_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  characterCard: {
    width: PAGE_WIDTH,
    height: SCREEN_HEIGHT * 0.58,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  spotlightContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  spotlight: {
    width: SCREEN_WIDTH * 1.2,
    height: SCREEN_HEIGHT * 0.8,
    borderRadius: SCREEN_WIDTH * 0.6,
  },
  characterImageContainer: {
    zIndex: 2,
  },
  glowContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  characterImage: {
    width: SCREEN_WIDTH * 0.55,
    height: SCREEN_HEIGHT * 0.36,
  },
  emojiLarge: {
    fontSize: 180,
  },
  characterInfo: {
    position: 'absolute',
    bottom: -20,
    left: 0,
    right: 0,
    zIndex: 3,
  },
  infoGradient: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  nameContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  characterName: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
    textAlign: 'center',
  },
  characterDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  heroBadgeText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  bottomSection: {
    paddingHorizontal: 32,
    paddingBottom: 24,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  paginationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paginationDotActive: {
    borderRadius: 5,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  selectButton: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  selectButtonGradient: {
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  selectButtonText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  buttonArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '900',
  },
});
