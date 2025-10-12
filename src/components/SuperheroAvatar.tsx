/**
 * SuperheroAvatar Component
 *
 * Displays the player's avatar with their unlocked superhero equipment
 * Shows progression from regular kid to full superhero
 */

import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle } from 'react-native';
import { Avatar } from '../utils/constants';
import { PlayerEquipment, SUPERHERO_EQUIPMENT, getEquipmentEmoji } from '../models/SuperheroEquipment';
import { getEquipmentSprite } from '../config/equipmentPositions';

interface SuperheroAvatarProps {
  avatar: Avatar;
  equipment: PlayerEquipment;
  size?: 'small' | 'medium' | 'large';
  showEquipmentBadges?: boolean;
  showEquipmentImages?: boolean; // New prop to show equipment images on sprite
  style?: ViewStyle;
}

export const SuperheroAvatar: React.FC<SuperheroAvatarProps> = ({
  avatar,
  equipment,
  size = 'medium',
  showEquipmentBadges = true,
  showEquipmentImages = false,
  style,
}) => {
  // Size configurations
  const sizeConfig = {
    small: { avatar: 70, equipment: 24, badge: 28 }, // Reduced from 80 to 70 for better header fit
    medium: { avatar: 100, equipment: 28, badge: 32 },
    large: { avatar: 120, equipment: 32, badge: 36 },
  };

  const config = sizeConfig[size];

  // Get unlocked equipment pieces
  const unlockedPieces = SUPERHERO_EQUIPMENT.filter(piece =>
    equipment.unlockedEquipment.includes(piece.id)
  );

  // Render with equipment combination sprite (full body with equipment)
  if (showEquipmentImages && avatar.image2DUrl) {
    // Use smaller multiplier for small size to fit better in compact spaces like headers
    const multiplier = size === 'small' ? 2.0 : 2.5;
    const spriteSize = config.avatar * multiplier;

    // Get the correct sprite based on unlocked equipment
    const equipmentSprite = getEquipmentSprite(avatar.name, equipment.unlockedEquipment);
    const displaySprite = equipmentSprite || avatar.image2DUrl;

    return (
      <View style={[styles.spriteContainer, style, { width: spriteSize, height: spriteSize }]}>
        {/* Character Sprite with Equipment (pre-rendered combination) */}
        <Image
          source={typeof displaySprite === 'string' ? { uri: displaySprite } : displaySprite}
          style={[
            styles.spriteImage,
            {
              width: spriteSize,
              height: spriteSize,
            },
          ]}
          resizeMode="contain"
        />
      </View>
    );
  }

  // Default render with circular avatar and badges
  // Calculate total container size to accommodate badges
  const totalSize = config.avatar + (showEquipmentBadges && unlockedPieces.length > 0 ? config.badge * 2 : 0);

  return (
    <View style={[styles.container, style, { width: totalSize, height: totalSize }]}>
      {/* Avatar Circle */}
      <View
        style={[
          styles.avatarContainer,
          {
            width: config.avatar,
            height: config.avatar,
            borderRadius: config.avatar / 2,
          },
        ]}
      >
        {avatar.image2DUrl ? (
          <Image
            source={typeof avatar.image2DUrl === 'string' ? { uri: avatar.image2DUrl } : avatar.image2DUrl}
            style={[
              styles.avatarImage,
              {
                width: config.avatar,
                height: config.avatar,
                borderRadius: config.avatar / 2,
              },
            ]}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.avatarCircle}>
            <Text style={[styles.avatarEmoji, { fontSize: config.avatar * 0.5 }]}>
              {avatar.emoji}
            </Text>
          </View>
        )}

        {/* Glow ring for superhero status */}
        {unlockedPieces.length > 0 && (
          <View
            style={[
              styles.glowRing,
              {
                width: config.avatar + 8,
                height: config.avatar + 8,
                borderRadius: (config.avatar + 8) / 2,
                borderWidth: unlockedPieces.length === 3 ? 4 : 2,
              },
            ]}
          />
        )}
      </View>

      {/* Equipment Badges (displayed around avatar) */}
      {showEquipmentBadges && unlockedPieces.length > 0 && (
        <View
          style={[
            styles.equipmentContainer,
            {
              width: totalSize,
              height: totalSize,
            },
          ]}
        >
          {unlockedPieces.map((piece, index) => {
            const emoji = getEquipmentEmoji(piece, equipment);
            const isFlawless = equipment.flawlessEquipment.includes(piece.id);

            // Position equipment badges around the avatar in a circle
            const angle = (index / unlockedPieces.length) * 2 * Math.PI - Math.PI / 2; // Start from top
            const radius = config.avatar * 0.55; // Slightly reduced radius for better fit
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <View
                key={piece.id}
                style={[
                  styles.equipmentBadge,
                  {
                    width: config.badge,
                    height: config.badge,
                    borderRadius: config.badge / 2,
                    left: totalSize / 2 + x - config.badge / 2,
                    top: totalSize / 2 + y - config.badge / 2,
                    backgroundColor: isFlawless ? '#FFD93D' : 'rgba(255,255,255,0.9)',
                  },
                ]}
              >
                <Text style={{ fontSize: config.badge * 0.5 }}>
                  {emoji}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 3,
    borderColor: '#FFD93D',
  },
  avatarImage: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  avatarCircle: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 60,
  },
  glowRing: {
    position: 'absolute',
    top: -4,
    left: -4,
    borderColor: '#FFD93D',
    opacity: 0.6,
  },
  equipmentContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  equipmentBadge: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#1E3C72',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  // Styles for equipment sprite system (pre-rendered combinations)
  spriteContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spriteImage: {
    position: 'absolute',
  },
});
