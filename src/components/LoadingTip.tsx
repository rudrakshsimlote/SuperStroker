import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { LOADING_TIPS } from '../utils/constants';
import { LightbulbIcon } from './Icons';

interface LoadingTipProps {
  visible?: boolean;
}

/**
 * Loading Tip Component - Shows educational tips during loading
 * Displays random stroke education tips with smooth animations
 */
export const LoadingTip: React.FC<LoadingTipProps> = ({ visible = true }) => {
  const [currentTip, setCurrentTip] = useState('');
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    if (visible) {
      // Select random tip
      const randomTip = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
      setCurrentTip(randomTip);

      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible || !currentTip) return null;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
        style={styles.gradient}
      >
        <View style={styles.iconContainer}>
          <LightbulbIcon size={32} color={Colors.neutral[800]} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.label}>DID YOU KNOW?</Text>
          <Text style={styles.tip}>{currentTip}</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  gradient: {
    flexDirection: 'row',
    padding: Spacing.base,
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.accent.yellow,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[600],
    letterSpacing: 1,
    marginBottom: 4,
  },
  tip: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
});
