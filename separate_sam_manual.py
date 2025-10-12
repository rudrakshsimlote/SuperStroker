#!/usr/bin/env python3
"""
Sam Sprite Manual Extractor
Extracts Sam sprites from first column with specific dimensions for each sprite.
"""

from PIL import Image
import os


def extract_sam_sprites():
    """
    Extract Sam sprites from first column with manual dimensions.
    Most sprites are 132x285, but 3rd sprite (index 2) is 244x208.
    """
    output_folder = 'assets/sprites/sam'
    os.makedirs(output_folder, exist_ok=True)

    # Open the sprite sheet
    sprite_sheet = Image.open('assets/Sam_Book.png')
    print(f"Opened sprite sheet: assets/Sam_Book.png")
    print(f"Size: {sprite_sheet.size}")
    print(f"Mode: {sprite_sheet.mode}")

    # Ensure the image has an alpha channel for transparency
    if sprite_sheet.mode != 'RGBA':
        sprite_sheet = sprite_sheet.convert('RGBA')

    # Define each sprite manually: (left, top, width, height)
    # Using exact Y boundaries with 27px padding between sprites:
    # Sprite ends: 266, 543, 759, 999, 1218
    # With 27px padding between each
    # Full column width: 267px
    # Added 25px to each height to capture full feet
    # Adjusted: top +20 (cut top), height +20 (extend bottom)
    sprites = [
        (0, 20, 267, 300),        # Sprite 0: Y=20, height: 291+20=311
        (0, 313, 267, 285),       # Sprite 1: Y=313, height: 275+20=295
        (0, 590, 267, 224),       # Sprite 2: Y=590, height: 214+20=234
        (0, 806, 267, 248),       # Sprite 3: Y=806, height: 238+20=258
        (0, 1046, 267, 227),      # Sprite 4: Y=1046, height: 217+20=237
    ]

    for i, (left, top, width, height) in enumerate(sprites):
        # Calculate crop box
        right = left + width
        bottom = top + height

        # Check if we're going beyond the image
        if bottom > sprite_sheet.size[1]:
            print(f"Sprite {i} would go beyond image height, adjusting...")
            bottom = sprite_sheet.size[1]
            height = bottom - top

        # Crop the frame
        frame = sprite_sheet.crop((left, top, right, bottom))

        # Save the frame
        output_filename = f"sam_{i:03d}.png"
        output_path = os.path.join(output_folder, output_filename)
        frame.save(output_path, 'PNG')

        print(f"Saved frame {i}: {output_filename} ({width}x{height} at position {left},{top})")

    print(f"\nTotal frames extracted: {len(sprites)}")
    print(f"Frames saved to: {output_folder}")


if __name__ == '__main__':
    print("=" * 60)
    print("EXTRACTING SAM SPRITES - FIRST COLUMN WITH MANUAL DIMENSIONS")
    print("=" * 60)
    extract_sam_sprites()
    print("\n" + "=" * 60)
    print("EXTRACTION COMPLETE!")
    print("=" * 60)
