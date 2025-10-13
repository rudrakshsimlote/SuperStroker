import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HapticService } from '../services/HapticService';
import { createAudioPlayer } from 'expo-audio';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import {
  SparkleIcon,
  BootsIcon,
  GogglesIcon,
  CapeIcon,
  TrophyIcon,
  MedalIcon,
  HeartIcon,
  FireIcon,
  RocketIcon,
  TargetIcon,
  PhoneCallIcon,
  TimerIcon,
  StarIcon,
  TheaterIcon,
  HeadphonesIcon,
} from './Icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'badge' | 'equipment' | 'flawless';
}

interface AchievementNotificationProps {
  achievement: Achievement;
  onDismiss: () => void;
  visible: boolean;
}

export const AchievementNotification: React.FC<AchievementNotificationProps> = ({
  achievement,
  onDismiss,
  visible,
}) => {
  const slideAnim = useRef(new Animated.Value(-200)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      playAchievementAnimation();
    }
  }, [visible]);

  const playAchievementAnimation = async () => {
    // Haptic feedback (primary notification method)
    HapticService.achievementUnlocked();

    // Play achievement sound (optional, falls back silently if unavailable)
    try {
      const sound = createAudioPlayer(require('../../assets/sounds/achievement.mp3'));
      sound.volume = 0.8;
      sound.play();

      // Remove after playing
      const listener = () => {
        if (sound.currentStatus.didJustFinish) {
          sound.removeListener('playbackStatusUpdate', listener);
          sound.remove();
        }
      };
      sound.addListener('playbackStatusUpdate', listener);
    } catch (error) {
      // Sound file not available - silently fall back to haptic only
      // This is expected and not an error condition
    }

    // Animate in
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulsing glow effect
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      dismissNotification();
    }, 4000);
  };

  const dismissNotification = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -200,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss();
    });
  };

  if (!visible) return null;

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const getGradientColors = (): [string, string, string] => {
    switch (achievement.type) {
      case 'flawless':
        return ['#FFD700', '#FFA500', '#FF8C00']; // Gold gradient
      case 'equipment':
        return ['#9C27B0', '#7B1FA2', '#6A1B9A']; // Purple gradient
      default:
        return ['#4CAF50', '#45A049', '#388E3C']; // Green gradient
    }
  };

  const renderIcon = () => {
    const iconColor = Colors.neutral.white;
    const iconSize = 48;

    // Map icon strings to SVG components
    switch (achievement.icon) {
      // Equipment icons
      case 'boots':
      case 'boots-flawless':
      case '👢':
        return <BootsIcon size={iconSize} color={iconColor} />;
      case 'goggles':
      case 'goggles-flawless':
      case '🥽':
        return <GogglesIcon size={iconSize} color={iconColor} />;
      case 'cape':
      case 'cape-flawless':
        return <CapeIcon size={iconSize} color={iconColor} />;

      // General achievement icons
      case 'heart':
      case '💖':
        return <HeartIcon size={iconSize} color={iconColor} />;
      case 'trophy':
      case '🏆':
        return <TrophyIcon size={iconSize} color={iconColor} />;
      case 'medal':
        return <MedalIcon size={iconSize} color={iconColor} />;
      case '🔥':
      case '🔥🔥':
        return <FireIcon size={iconSize} color={iconColor} />;
      case '🚀':
        return <RocketIcon size={iconSize} color={iconColor} />;
      case '🎯':
        return <TargetIcon size={iconSize} color={iconColor} />;
      case '📞':
        return <PhoneCallIcon size={iconSize} color={iconColor} />;
      case '⏱️':
        return <TimerIcon size={iconSize} color={iconColor} />;
      case '⭐':
        return <StarIcon size={iconSize} color={iconColor} />;
      case '🎭':
        return <TheaterIcon size={iconSize} color={iconColor} />;
      case '🎧':
        return <HeadphonesIcon size={iconSize} color={iconColor} />;

      // Combined flawless icons - show sparkle with icon
      case '✨👢':
        return (
          <View style={styles.iconStack}>
            <BootsIcon size={iconSize} color={iconColor} />
            <View style={styles.sparkleTopRight}>
              <SparkleIcon size={20} color="#FFD93D" />
            </View>
          </View>
        );
      case '✨🥽':
        return (
          <View style={styles.iconStack}>
            <GogglesIcon size={iconSize} color={iconColor} />
            <View style={styles.sparkleTopRight}>
              <SparkleIcon size={20} color="#FFD93D" />
            </View>
          </View>
        );
      case '✨🎭':
        return (
          <View style={styles.iconStack}>
            <TheaterIcon size={iconSize} color={iconColor} />
            <View style={styles.sparkleTopRight}>
              <SparkleIcon size={20} color="#FFD93D" />
            </View>
          </View>
        );
      case '✨🎧':
        return (
          <View style={styles.iconStack}>
            <HeadphonesIcon size={iconSize} color={iconColor} />
            <View style={styles.sparkleTopRight}>
              <SparkleIcon size={20} color="#FFD93D" />
            </View>
          </View>
        );
      case '⭐🦸⭐':
        return (
          <View style={styles.iconStack}>
            <TrophyIcon size={iconSize} color={iconColor} />
            <View style={styles.sparkleLeft}>
              <StarIcon size={16} color="#FFD93D" />
            </View>
            <View style={styles.sparkleRight}>
              <StarIcon size={16} color="#FFD93D" />
            </View>
          </View>
        );

      default:
        // Fallback to text emoji if no SVG match
        return <Text style={styles.icon}>{achievement.icon}</Text>;
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY: slideAnim },
            { scale: scaleAnim },
          ],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={dismissNotification}
        style={styles.touchable}
      >
        <LinearGradient
          colors={getGradientColors()}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Glow effect border */}
          <Animated.View
            style={[
              styles.glowBorder,
              {
                opacity: glowOpacity,
                borderColor: achievement.type === 'flawless' ? '#FFD700' : '#FFFFFF',
              },
            ]}
          />

          {/* Content */}
          <View style={styles.content}>
            {/* Icon */}
            <View style={styles.iconContainer}>
              {renderIcon()}
            </View>

            {/* Text */}
            <View style={styles.textContainer}>
              <View style={styles.headerRow}>
                {achievement.type === 'flawless' && (
                  <SparkleIcon size={14} color={Colors.neutral.white} />
                )}
                <Text style={[styles.label, achievement.type === 'flawless' && { marginLeft: 4 }]}>
                  ACHIEVEMENT UNLOCKED
                </Text>
                {achievement.type === 'flawless' && (
                  <SparkleIcon size={14} color={Colors.neutral.white} />
                )}
              </View>
              <Text style={styles.title}>{achievement.name}</Text>
              <Text style={styles.description}>{achievement.description}</Text>
            </View>
          </View>

          {/* Tap to dismiss hint */}
          <Text style={styles.dismissHint}>Tap to dismiss</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: Spacing.base,
    right: Spacing.base,
    zIndex: 10000,
  },
  touchable: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.xl,
  },
  gradient: {
    padding: Spacing.base,
    borderRadius: BorderRadius.xl,
    position: 'relative',
  },
  glowBorder: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: BorderRadius.xl,
    borderWidth: 3,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  iconContainer: {
    width: 70,
    height: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  icon: {
    fontSize: 40,
  },
  iconStack: {
    position: 'relative',
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sparkleTopRight: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  sparkleLeft: {
    position: 'absolute',
    top: 0,
    left: -8,
  },
  sparkleRight: {
    position: 'absolute',
    top: 0,
    right: -8,
  },
  textContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  label: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
    marginBottom: 2,
  },
  description: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255, 255, 255, 0.95)',
    lineHeight: Typography.lineHeight.tight * Typography.fontSize.sm,
  },
  dismissHint: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: Spacing.xs,
    fontStyle: 'italic',
  },
});
