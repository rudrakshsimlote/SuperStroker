/**
 * Equipment Positioning Configuration
 *
 * Defines where each equipment piece should be positioned on character sprites
 * Positions are relative percentages (0-1) of the sprite dimensions
 */

export interface EquipmentPosition {
  /** X position as percentage of sprite width (0-1) */
  x: number;
  /** Y position as percentage of sprite height (0-1) */
  y: number;
  /** Scale of equipment relative to sprite (0-1) */
  scale: number;
  /** Z-index for layering (higher = on top) */
  zIndex: number;
}

export interface CharacterEquipmentPositions {
  [equipmentId: string]: EquipmentPosition;
}

/**
 * Equipment positions for Sam character
 */
export const SAM_EQUIPMENT_POSITIONS: CharacterEquipmentPositions = {
  balance_boots: {
    x: 0.5,      // Centered horizontally
    y: 0.85,     // Near bottom (feet area)
    scale: 0.35, // 35% of sprite size
    zIndex: 1,
  },
  vision_goggles: {
    x: 0.5,      // Centered horizontally
    y: 0.18,     // Near top (head/eyes area)
    scale: 0.3,
    zIndex: 5,   // On top of face
  },
  detective_mask: {
    x: 0.5,
    y: 0.22,     // Face area
    scale: 0.35,
    zIndex: 4,
  },
  power_gloves: {
    x: 0.5,
    y: 0.5,      // Hands area
    scale: 0.3,
    zIndex: 2,
  },
  hero_cape: {
    x: 0.5,
    y: 0.4,      // Back/shoulders area
    scale: 0.5,
    zIndex: 0,   // Behind character
  },
};

/**
 * Equipment positions for Maya character
 */
export const MAYA_EQUIPMENT_POSITIONS: CharacterEquipmentPositions = {
  balance_boots: {
    x: 0.5,
    y: 0.85,
    scale: 0.35,
    zIndex: 1,
  },
  vision_goggles: {
    x: 0.5,
    y: 0.18,
    scale: 0.3,
    zIndex: 5,
  },
  detective_mask: {
    x: 0.5,
    y: 0.22,
    scale: 0.35,
    zIndex: 4,
  },
  power_gloves: {
    x: 0.5,
    y: 0.5,
    scale: 0.3,
    zIndex: 2,
  },
  hero_cape: {
    x: 0.5,
    y: 0.4,
    scale: 0.5,
    zIndex: 0,
  },
};

/**
 * Get equipment positions for a specific avatar
 */
export const getEquipmentPositions = (avatarName: string): CharacterEquipmentPositions => {
  switch (avatarName.toLowerCase()) {
    case 'sam':
      return SAM_EQUIPMENT_POSITIONS;
    case 'maya':
      return MAYA_EQUIPMENT_POSITIONS;
    default:
      return SAM_EQUIPMENT_POSITIONS; // Default to Sam's positions
  }
};

/**
 * Equipment combination sprites for Sam
 * These are pre-rendered full-body sprites with equipment already applied
 */
export const SAM_EQUIPMENT_SPRITES = {
  goggles: require('../../assets/equipment/sam_goggles.png'),
  boots: require('../../assets/equipment/sam_boots.png'),
  cape: require('../../assets/equipment/sam_cape.png'),
  goggles_boot: require('../../assets/equipment/sam_goggles_boot.png'),
  goggles_cape: require('../../assets/equipment/sam_goggles_cape.png'),
  cape_boot: require('../../assets/equipment/sam_cape_boot.png'),
  goggles_cape_boot: require('../../assets/equipment/sam_goggles_cape_boot.png'),
};

/**
 * Equipment combination sprites for Maya
 * These are pre-rendered full-body sprites with equipment already applied
 */
export const MAYA_EQUIPMENT_SPRITES = {
  goggles: require('../../assets/equipment/maya_goggles.png'),
  boots: require('../../assets/equipment/maya_boot.png'),
  cape: require('../../assets/equipment/maya_cape.png'),
  goggles_cape: require('../../assets/equipment/maya_goggles_cape.png'),
  cape_boot: require('../../assets/equipment/maya_cape_boot.png'),
  goggles_cape_boot: require('../../assets/equipment/maya_goggles_cape_boot.png'),
};

/**
 * Get the correct sprite based on unlocked equipment
 * Returns the appropriate combination sprite or null for base sprite
 */
export const getEquipmentSprite = (avatarName: string, unlockedEquipment: string[]): any => {
  const avatarNameLower = avatarName.toLowerCase();

  // Check if this avatar has equipment sprites
  if (avatarNameLower !== 'sam' && avatarNameLower !== 'maya') {
    return null;
  }

  const hasGoggles = unlockedEquipment.includes('vision_goggles');
  const hasBoots = unlockedEquipment.includes('balance_boots');
  const hasCape = unlockedEquipment.includes('hero_cape');

  // Get the appropriate sprite set for this avatar
  const sprites = avatarNameLower === 'sam' ? SAM_EQUIPMENT_SPRITES : MAYA_EQUIPMENT_SPRITES;

  // Return the matching combination sprite (in priority order)
  // Check 3-piece combinations first
  if (hasGoggles && hasCape && hasBoots) {
    return sprites.goggles_cape_boot;
  }

  // Check 2-piece combinations
  if (hasGoggles && hasCape) {
    return sprites.goggles_cape;
  }
  if (hasGoggles && hasBoots) {
    // Maya doesn't have goggles_boot combination, fall back to just goggles
    if (avatarNameLower === 'maya') {
      return sprites.goggles;
    }
    return SAM_EQUIPMENT_SPRITES.goggles_boot;
  }
  if (hasCape && hasBoots) {
    return sprites.cape_boot;
  }

  // Check single pieces
  if (hasGoggles) {
    return sprites.goggles;
  }
  if (hasCape) {
    return sprites.cape;
  }
  if (hasBoots) {
    return sprites.boots;
  }

  // No equipment - use base sprite
  return null;
};

/**
 * Legacy equipment images (kept for compatibility)
 */
export const EQUIPMENT_IMAGES = {
  // These are no longer used with the combination sprite system
};
