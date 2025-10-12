import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { Animated, View, StyleSheet, Image, ImageSourcePropType } from 'react-native';

export interface AnimatedSpriteProps {
  spriteSheet: ImageSourcePropType;
  frameWidth: number;
  frameHeight: number;
  totalFrames: number;
  framesPerRow: number;
  animationSpeed?: number; // ms per frame
  loop?: boolean;
  autoPlay?: boolean;
  startFrame?: number; // Which frame to start from
  endFrame?: number; // Which frame to end at (for animation sequences)
  onAnimationComplete?: () => void;
  style?: any;
}

export interface AnimatedSpriteRef {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setFrame: (frame: number) => void;
}

/**
 * Animated Sprite Component for sprite sheet animations
 * Displays individual frames from a sprite sheet in sequence
 */
export const AnimatedSprite = forwardRef<AnimatedSpriteRef, AnimatedSpriteProps>(({
  spriteSheet,
  frameWidth,
  frameHeight,
  totalFrames,
  framesPerRow,
  animationSpeed = 150,
  loop = true,
  autoPlay = true,
  startFrame = 0,
  endFrame,
  onAnimationComplete,
  style,
}, ref) => {
  const currentFrame = useRef(startFrame);
  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const spriteSheetWidth = frameWidth * framesPerRow;
  const spriteSheetHeight = frameHeight * Math.ceil(totalFrames / framesPerRow);

  const maxFrame = endFrame !== undefined ? endFrame : totalFrames - 1;

  useEffect(() => {
    updateFrame(currentFrame.current);
    if (autoPlay) {
      startAnimation();
    }

    return () => {
      stopAnimation();
    };
  }, [autoPlay, startFrame, endFrame]);

  const startAnimation = () => {
    stopAnimation();

    animationRef.current = setInterval(() => {
      currentFrame.current += 1;

      if (currentFrame.current > maxFrame) {
        if (loop) {
          currentFrame.current = startFrame;
        } else {
          stopAnimation();
          onAnimationComplete?.();
          return;
        }
      }

      updateFrame(currentFrame.current);
    }, animationSpeed);
  };

  const stopAnimation = () => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
      animationRef.current = null;
    }
  };

  const resetAnimation = () => {
    stopAnimation();
    currentFrame.current = startFrame;
    updateFrame(startFrame);
  };

  const setFrame = (frame: number) => {
    const clampedFrame = Math.max(0, Math.min(frame, totalFrames - 1));
    currentFrame.current = clampedFrame;
    updateFrame(clampedFrame);
  };

  useImperativeHandle(ref, () => ({
    play: startAnimation,
    pause: stopAnimation,
    reset: resetAnimation,
    setFrame,
  }));

  const updateFrame = (frame: number) => {
    const row = Math.floor(frame / framesPerRow);
    const col = frame % framesPerRow;

    // Update position to show the correct frame
    translateX.setValue(-col * frameWidth);
    translateY.setValue(-row * frameHeight);
  };

  return (
    <View style={[styles.container, { width: frameWidth, height: frameHeight }, style]}>
      <Animated.View
        style={{
          transform: [{ translateX }, { translateY }],
        }}
      >
        <Image
          source={spriteSheet}
          style={{
            width: spriteSheetWidth,
            height: spriteSheetHeight,
          }}
          resizeMode="cover"
        />
      </Animated.View>
    </View>
  );
});

AnimatedSprite.displayName = 'AnimatedSprite';

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
