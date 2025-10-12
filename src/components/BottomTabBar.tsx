import React, { useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../theme/design';
import { GameControllerIcon, BookIcon, UserIcon } from './Icons';

export interface TabItem {
  key: string;
  label: string;
  icon: 'game' | 'book' | 'user';
  activeColor: string;
}

const IconComponent = ({ icon, size, color }: { icon: string; size: number; color: string }) => {
  switch (icon) {
    case 'game':
      return <GameControllerIcon size={size} color={color} />;
    case 'book':
      return <BookIcon size={size} color={color} />;
    case 'user':
      return <UserIcon size={size} color={color} />;
    default:
      return null;
  }
};

const TabButton: React.FC<{
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
}> = ({ tab, isActive, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      // Entrance animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isActive]);

  const handlePress = () => {
    // Haptic feedback
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    // Press animation
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.9,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: isActive ? 1.1 : 1,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    onPress();
  };

  return (
    <TouchableOpacity
      style={styles.tab}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Active Background Glow */}
        {isActive && (
          <Animated.View
            style={[
              styles.activeGlow,
              {
                opacity: glowAnim,
              },
            ]}
          >
            <LinearGradient
              colors={['rgba(255, 217, 61, 0.3)', 'rgba(255, 107, 107, 0.2)', 'transparent']}
              style={styles.glowGradient}
            />
          </Animated.View>
        )}

        {/* Icon Container with Gradient Background */}
        <View style={[styles.iconWrapper, isActive && styles.iconWrapperActive]}>
          {isActive ? (
            <LinearGradient
              colors={['rgba(255, 217, 61, 0.15)', 'rgba(255, 107, 107, 0.15)']}
              style={styles.iconGradient}
            >
              <IconComponent
                icon={tab.icon}
                size={26}
                color={Colors.accent.yellow}
              />
            </LinearGradient>
          ) : (
            <IconComponent
              icon={tab.icon}
              size={24}
              color="rgba(255,255,255,0.5)"
            />
          )}
        </View>

        {/* Label */}
        <Text
          style={[
            styles.label,
            {
              color: isActive ? Colors.accent.yellow : 'rgba(255,255,255,0.5)',
              fontWeight: isActive ? Typography.fontWeight.black : Typography.fontWeight.semibold,
            },
          ]}
        >
          {tab.label}
        </Text>

        {/* Active Indicator Dot */}
        {isActive && (
          <Animated.View
            style={[
              styles.activeDot,
              {
                opacity: glowAnim,
              },
            ]}
          />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

interface BottomTabBarProps {
  tabs: TabItem[];
  activeTab: string;
  onTabPress: (key: string) => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  tabs,
  activeTab,
  onTabPress,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <BlurView intensity={90} tint="dark" style={styles.blurContainer}>
        <LinearGradient
          colors={['rgba(30, 60, 114, 0.95)', 'rgba(42, 82, 152, 0.9)']}
          style={styles.gradientOverlay}
        >
          <View style={[styles.tabContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            {tabs.map((tab) => (
              <TabButton
                key={tab.key}
                tab={tab}
                isActive={activeTab === tab.key}
                onPress={() => onTabPress(tab.key)}
              />
            ))}
          </View>
        </LinearGradient>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
      },
      android: {
        elevation: 24,
      },
    }),
  },
  blurContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    overflow: 'hidden',
  },
  gradientOverlay: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    justifyContent: 'space-around',
    gap: Spacing.xs,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingVertical: Spacing.xs,
    overflow: 'visible',
  },
  activeGlow: {
    position: 'absolute',
    width: 70,
    height: 70,
    top: -5,
    borderRadius: 35,
  },
  glowGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xs,
  },
  iconWrapperActive: {
    // Active styling applied via gradient
  },
  iconGradient: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: 'rgba(255, 217, 61, 0.3)',
  },
  label: {
    fontSize: 12,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  activeDot: {
    position: 'absolute',
    bottom: -6,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.accent.yellow,
  },
});
