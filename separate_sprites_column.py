#!/usr/bin/env python3
"""
Sprite Sheet Column Separator
Separates a single column from sprite sheet (top to bottom).
"""

from PIL import Image
import os


def separate_sprite_column(
    input_path,
    output_folder,
    frame_width,
    frame_height,
    column_index,
    rows,
    name_prefix
):
    """
    Separate a single column from a sprite sheet (top to bottom).

    Args:
        input_path: Path to the sprite sheet image
        output_folder: Folder to save individual frames
        frame_width: Width of each frame in pixels
        frame_height: Height of each frame in pixels
        column_index: Which column to extract (0-based)
        rows: Number of rows to extract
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

    # Extract each frame from the specified column, going down
    for row in range(rows):
        # Calculate the position of the current frame
        left = column_index * frame_width
        upper = row * frame_height
        right = left + frame_width
        lower = upper + frame_height

        # Crop the frame from the sprite sheet
        frame = sprite_sheet.crop((left, upper, right, lower))

        # Save the frame with a zero-padded number
        output_filename = f"{name_prefix}_{frame_number:03d}.png"
        output_path = os.path.join(output_folder, output_filename)
        frame.save(output_path, 'PNG')

        print(f"Saved frame {frame_number}: {output_filename} (row {row}, col {column_index})")
        frame_number += 1

    print(f"\nTotal frames extracted: {frame_number}")
    print(f"Frames saved to: {output_folder}")


def main():
    print("=" * 60)
    print("SEPARATING SAM SPRITE SHEET - FIRST COLUMN (TOP TO BOTTOM)")
    print("=" * 60)
    # Configuration for Sam sprite sheet - first column only, going down
    # User specified: most sprites are 167x289 going down
    # Extract only first column (column 0), using 167x289 dimensions
    separate_sprite_column(
        input_path='assets/Sam_Book.png',
        output_folder='assets/sprites/sam',
        frame_width=167,
        frame_height=289,
        column_index=0,  # First column
        rows=4,  # Extract 4 frames (1280/289 ≈ 4.4)
        name_prefix='sam'
    )

    print("\n" + "=" * 60)
    print("SPRITE SEPARATION COMPLETE!")
    print("=" * 60)


if __name__ == '__main__':
    main()
