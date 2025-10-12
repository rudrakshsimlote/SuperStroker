import { ImageSourcePropType } from 'react-native';

// New simple configuration using individual images
export interface SimpleAnimationConfig {
  images: ImageSourcePropType[];
  speed: number; // ms per frame
  loop: boolean;
}

// Legacy sprite sheet config (for reference)
export interface SpriteConfig {
  spriteSheet: ImageSourcePropType;
  frameWidth: number;
  frameHeight: number;
  totalFrames: number;
  framesPerRow: number;
}

export interface AnimationSequence {
  startFrame: number;
  endFrame: number;
  speed: number; // ms per frame
  loop: boolean;
}

export type GrandmaAnimation = 'idle' | 'happy' | 'worried' | 'dizzy' | 'talk' | 'wave';
export type SamAnimation = 'idle' | 'happy' | 'worried' | 'talk' | 'superhero' | 'flying';

/**
 * Grandma sprite sheet configuration
 * 4x4 grid = 16 frames total
 * Sprite sheet is typically 512x512 or 1024x1024
 */
export const GRANDMA_SPRITE: SpriteConfig = {
  spriteSheet: require('../../assets/Grandma_Book.png'),
  frameWidth: 128,  // For a 512x512 sprite sheet with 4 columns = 128px per frame
  frameHeight: 128, // For a 512x512 sprite sheet with 4 rows = 128px per frame
  totalFrames: 16,
  framesPerRow: 4,
};

/**
 * Grandma animation sequences
 * Frames are organized in the sprite sheet to tell a story
 */
export const GRANDMA_ANIMATIONS: Record<GrandmaAnimation, AnimationSequence> = {
  idle: {
    startFrame: 0,
    endFrame: 1,
    speed: 600,
    loop: true,
  },
  happy: {
    startFrame: 0,
    endFrame: 3,
    speed: 300,
    loop: true,
  },
  talk: {
    startFrame: 1,
    endFrame: 2,
    speed: 250,
    loop: true,
  },
  wave: {
    startFrame: 2,
    endFrame: 3,
    speed: 400,
    loop: true,
  },
  worried: {
    startFrame: 8,
    endFrame: 10,
    speed: 500,
    loop: true,
  },
  dizzy: {
    startFrame: 10,
    endFrame: 11,
    speed: 200,
    loop: true,
  },
};

/**
 * Sam sprite sheet configuration
 * 4x3 grid = 12 frames total
 * Assuming similar dimensions to Grandma sprite
 */
export const SAM_SPRITE: SpriteConfig = {
  spriteSheet: require('../../assets/Sam_Book.png'),
  frameWidth: 128,  // For a 512-wide sprite sheet with 4 columns
  frameHeight: 170, // For a ~510-tall sprite sheet with 3 rows (512/3 ≈ 170)
  totalFrames: 12,
  framesPerRow: 4,
};

/**
 * Sam animation sequences
 * Sam has regular poses and superhero/flying poses
 */
export const SAM_ANIMATIONS: Record<SamAnimation, AnimationSequence> = {
  idle: {
    startFrame: 0,
    endFrame: 1,
    speed: 600,
    loop: true,
  },
  happy: {
    startFrame: 0,
    endFrame: 2,
    speed: 300,
    loop: true,
  },
  talk: {
    startFrame: 1,
    endFrame: 2,
    speed: 250,
    loop: true,
  },
  worried: {
    startFrame: 8,
    endFrame: 9,
    speed: 500,
    loop: true,
  },
  superhero: {
    startFrame: 4,
    endFrame: 5,
    speed: 150,
    loop: true,
  },
  flying: {
    startFrame: 4,
    endFrame: 7,
    speed: 120,
    loop: true,
  },
};

/**
 * SIMPLE ANIMATION CONFIGURATIONS
 * Using individual image files separated from sprite sheets
 */

// Grandma individual frames (12 frames total, 4x3 grid, 256x341 pixels each)
// Row 0: idle/happy poses (0-3)
// Row 1: worried/talking poses (4-7)
// Row 2: special poses like waving, dizzy (8-11)
export const SIMPLE_GRANDMA_ANIMATIONS: Record<GrandmaAnimation, SimpleAnimationConfig> = {
  idle: {
    images: [
      require('../../assets/sprites/grandma/grandma_000.png'),
      require('../../assets/sprites/grandma/grandma_001.png'),
    ],
    speed: 600,
    loop: true,
  },
  happy: {
    images: [
      require('../../assets/sprites/grandma/grandma_000.png'),
      require('../../assets/sprites/grandma/grandma_001.png'),
      require('../../assets/sprites/grandma/grandma_002.png'),
      require('../../assets/sprites/grandma/grandma_003.png'),
    ],
    speed: 300,
    loop: true,
  },
  talk: {
    images: [
      require('../../assets/sprites/grandma/grandma_004.png'),
      require('../../assets/sprites/grandma/grandma_005.png'),
    ],
    speed: 250,
    loop: true,
  },
  wave: {
    images: [
      require('../../assets/sprites/grandma/grandma_003.png'),
      require('../../assets/sprites/grandma/grandma_002.png'),
      require('../../assets/sprites/grandma/grandma_003.png'),
    ],
    speed: 400,
    loop: true,
  },
  worried: {
    images: [
      require('../../assets/sprites/grandma/grandma_004.png'),
      require('../../assets/sprites/grandma/grandma_005.png'),
      require('../../assets/sprites/grandma/grandma_006.png'),
    ],
    speed: 500,
    loop: true,
  },
  dizzy: {
    images: [
      require('../../assets/sprites/grandma/grandma_008.png'),
      require('../../assets/sprites/grandma/grandma_009.png'),
      require('../../assets/sprites/grandma/grandma_010.png'),
    ],
    speed: 200,
    loop: true,
  },
};

// Sam individual frames (5 frames total, first column going down, variable heights)
// Frame 0: standing/idle pose (267x266)
// Frame 1: happy/laughing pose (267x250)
// Frame 2: superhero/cape pose (267x189)
// Frame 3: excited/flexing pose (267x213)
// Frame 4: sad/sitting pose (267x192)
export const SIMPLE_SAM_ANIMATIONS: Record<SamAnimation, SimpleAnimationConfig> = {
  idle: {
    images: [
      require('../../assets/sprites/sam/sam_000.png'),
      require('../../assets/sprites/sam/sam_001.png'),
    ],
    speed: 600,
    loop: true,
  },
  happy: {
    images: [
      require('../../assets/sprites/sam/sam_000.png'),
      require('../../assets/sprites/sam/sam_001.png'),
      require('../../assets/sprites/sam/sam_003.png'),
    ],
    speed: 300,
    loop: true,
  },
  talk: {
    images: [
      require('../../assets/sprites/sam/sam_001.png'),
      require('../../assets/sprites/sam/sam_000.png'),
    ],
    speed: 250,
    loop: true,
  },
  worried: {
    images: [
      require('../../assets/sprites/sam/sam_004.png'),
      require('../../assets/sprites/sam/sam_000.png'),
    ],
    speed: 500,
    loop: true,
  },
  superhero: {
    images: [
      require('../../assets/sprites/sam/sam_002.png'),
      require('../../assets/sprites/sam/sam_003.png'),
      require('../../assets/sprites/sam/sam_002.png'),
    ],
    speed: 150,
    loop: true,
  },
  flying: {
    images: [
      require('../../assets/sprites/sam/sam_002.png'),
      require('../../assets/sprites/sam/sam_003.png'),
      require('../../assets/sprites/sam/sam_002.png'),
    ],
    speed: 120,
    loop: true,
  },
};

/**
 * Helper function to get simple animation props for Grandma
 */
export function getSimpleGrandmaAnimation(animation: GrandmaAnimation): SimpleAnimationConfig {
  return SIMPLE_GRANDMA_ANIMATIONS[animation];
}

/**
 * Helper function to get simple animation props for Sam
 */
export function getSimpleSamAnimation(animation: SamAnimation): SimpleAnimationConfig {
  return SIMPLE_SAM_ANIMATIONS[animation];
}

/**
 * LEGACY SPRITE SHEET FUNCTIONS (kept for backwards compatibility)
 */
export function getGrandmaAnimationProps(animation: GrandmaAnimation) {
  const sequence = GRANDMA_ANIMATIONS[animation];
  return {
    ...GRANDMA_SPRITE,
    ...sequence,
    animationSpeed: sequence.speed,
  };
}

export function getSamAnimationProps(animation: SamAnimation) {
  const sequence = SAM_ANIMATIONS[animation];
  return {
    ...SAM_SPRITE,
    ...sequence,
    animationSpeed: sequence.speed,
  };
}
