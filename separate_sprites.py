#!/usr/bin/env python3
"""
Sprite Sheet Separator
Separates sprite sheet images into individual frames.
"""

from PIL import Image
import os


def separate_sprite_sheet(
    input_path,
    output_folder,
    frame_width,
    frame_height,
    columns,
    rows,
    name_prefix
):
    """
    Separate a sprite sheet into individual frames.

    Args:
        input_path: Path to the sprite sheet image
        output_folder: Folder to save individual frames
        frame_width: Width of each frame in pixels
        frame_height: Height of each frame in pixels
        columns: Number of columns in the sprite sheet
        rows: Number of rows in the sprite sheet
        name_prefix: Prefix for output file names
    """
    # Create output folder if it doesn't exist
    os.makedirs(output_folder, exist_ok=True)

    # Open the sprite sheet
    sprite_sheet = Image.open(input_path)
    print(f"Opened sprite sheet: {input_path}")
    print(f"Size: {sprite_sheet.size}")
    print(f"Mode: {sprite_sheet.mode}")

    # Ensure the image has an alpha channel for transparency
    if sprite_sheet.mode != 'RGBA':
        sprite_sheet = sprite_sheet.convert('RGBA')

    frame_number = 0

    # Extract each frame
    for row in range(rows):
        for col in range(columns):
            # Calculate the position of the current frame
            left = col * frame_width
            upper = row * frame_height
            right = left + frame_width
            lower = upper + frame_height

            # Crop the frame from the sprite sheet
            frame = sprite_sheet.crop((left, upper, right, lower))

            # Save the frame with a zero-padded number
            output_filename = f"{name_prefix}_{frame_number:03d}.png"
            output_path = os.path.join(output_folder, output_filename)
            frame.save(output_path, 'PNG')

            print(f"Saved frame {frame_number}: {output_filename} (row {row}, col {col})")
            frame_number += 1

    print(f"\nTotal frames extracted: {frame_number}")
    print(f"Frames saved to: {output_folder}")


def main():
    # Configuration for Grandma sprite sheet
    # 1024x1024 sheet, 4 columns x 3 rows = 256x341 per sprite
    print("=" * 60)
    print("SEPARATING GRANDMA SPRITE SHEET")
    print("=" * 60)
    separate_sprite_sheet(
        input_path='assets/Grandma_Book.png',
        output_folder='assets/sprites/grandma',
        frame_width=256,
        frame_height=341,
        columns=4,
        rows=3,
        name_prefix='grandma'
    )

    print("\n" + "=" * 60)
    print("SEPARATING SAM SPRITE SHEET - FIRST ROW ONLY")
    print("=" * 60)
    # Configuration for Sam sprite sheet - first row only
    # 800x1280 sheet, 3 columns x 5 rows = 266x256 per cell
    # Extract only first row (3 sprites)
    separate_sprite_sheet(
        input_path='assets/Sam_Book.png',
        output_folder='assets/sprites/sam',
        frame_width=267,
        frame_height=256,
        columns=3,
        rows=1,
        name_prefix='sam'
    )

    print("\n" + "=" * 60)
    print("SPRITE SEPARATION COMPLETE!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Check the 'assets/sprites/grandma' and 'assets/sprites/sam' folders")
    print("2. Update src/utils/spriteConfigs.ts with the new image paths")
    print("3. Choose which frames to use for each animation")


if __name__ == '__main__':
    main()
