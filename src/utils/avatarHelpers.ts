/**
 * Ready Player Me Avatar Helpers
 * Utilities for working with 2D and 3D avatars from Ready Player Me
 */

export type AvatarExpression = 'neutral' | 'happy' | 'sad' | 'angry' | 'lol' | 'excited';
export type AvatarPose =
  | 'standing'
  | 'thumbs-up'
  | 'power-stance'
  | 'relaxed'
  | 'waving';

export interface Avatar2DOptions {
  expression?: AvatarExpression;
  pose?: AvatarPose;
  size?: number; // 1-1024 pixels
  background?: string; // RGB format "144,89,156"
  quality?: number; // 0-100
}

/**
 * Extract avatar ID from Ready Player Me URL or ID
 */
export function extractAvatarId(urlOrId: string): string {
  if (urlOrId.includes('readyplayer.me')) {
    const match = urlOrId.match(/([a-f0-9]{24})/);
    return match ? match[1] : urlOrId;
  }
  return urlOrId;
}

/**
 * Get 2D avatar image URL from Ready Player Me
 */
export function get2DAvatarUrl(
  avatarUrlOrId: string,
  options: Avatar2DOptions = {}
): string {
  const avatarId = extractAvatarId(avatarUrlOrId);
  const params = new URLSearchParams();

  if (options.expression) params.append('expression', options.expression);
  if (options.pose) params.append('pose', options.pose);
  if (options.size) params.append('size', options.size.toString());
  if (options.background) params.append('background', options.background);
  if (options.quality) params.append('quality', options.quality.toString());

  const queryString = params.toString();
  const baseUrl = `https://models.readyplayer.me/${avatarId}.png`;

  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * Get 3D avatar GLB URL
 */
export function get3DAvatarUrl(avatarUrlOrId: string): string {
  const avatarId = extractAvatarId(avatarUrlOrId);
  return `https://models.readyplayer.me/${avatarId}.glb`;
}

/**
 * Preload 2D avatar images for better performance
 */
export async function preload2DAvatars(avatarIds: string[]): Promise<void> {
  const promises = avatarIds.map(id => {
    return new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve(); // Resolve anyway to not block
      img.src = get2DAvatarUrl(id, { size: 256 });
    });
  });

  await Promise.all(promises);
}

/**
 * Get multiple 2D variants of an avatar for different use cases
 */
export function getAvatarVariants(avatarUrlOrId: string) {
  return {
    // Small thumbnail for lists
    thumbnail: get2DAvatarUrl(avatarUrlOrId, {
      size: 128,
      quality: 80
    }),
    // Medium for cards
    card: get2DAvatarUrl(avatarUrlOrId, {
      size: 256,
      quality: 85
    }),
    // Large for profile
    profile: get2DAvatarUrl(avatarUrlOrId, {
      size: 512,
      quality: 90
    }),
    // Full quality
    fullSize: get2DAvatarUrl(avatarUrlOrId, {
      size: 1024,
      quality: 95
    }),
    // With happy expression for celebrations
    celebration: get2DAvatarUrl(avatarUrlOrId, {
      size: 512,
      expression: 'lol',
      pose: 'thumbs-up'
    }),
    // 3D model
    model3D: get3DAvatarUrl(avatarUrlOrId),
  };
}
