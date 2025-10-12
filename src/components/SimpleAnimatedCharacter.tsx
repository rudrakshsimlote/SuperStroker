import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Image, ImageSourcePropType } from 'react-native';

export interface SimpleAnimatedCharacterProps {
  images: ImageSourcePropType[];
  animationSpeed?: number; // ms per frame
  loop?: boolean;
  autoPlay?: boolean;
  style?: any;
}

/**
 * Simple Animated Character Component
 * Cycles through an array of individual image files
 * Much simpler and more reliable than sprite sheets
 */
export const SimpleAnimatedCharacter: React.FC<SimpleAnimatedCharacterProps> = ({
  images,
  animationSpeed = 300,
  loop = true,
  autoPlay = true,
  style,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const animationRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (autoPlay && images.length > 1) {
      startAnimation();
    }

    return () => {
      stopAnimation();
    };
  }, [autoPlay, images]);

  const startAnimation = () => {
    stopAnimation();

    animationRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = prev + 1;

        if (next >= images.length) {
          if (loop) {
            return 0;
          } else {
            stopAnimation();
            return prev;
          }
        }

        return next;
      });

      // Optional: Add a subtle fade effect when changing frames
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.9,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
    }, animationSpeed);
  };

  const stopAnimation = () => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
      animationRef.current = null;
    }
  };

  // If no images provided, return null
  if (!images || images.length === 0) {
    return null;
  }

  return (
    <Animated.Image
      source={images[currentIndex]}
      style={[styles.image, style, { opacity: fadeAnim }]}
      resizeMode="contain"
    />
  );
};

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
});
