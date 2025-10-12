# Converting SVG to PNG

The medical images have been created as SVG files. To use them in React Native:

## Option 1: Use react-native-svg (Recommended)
Install: `npm install react-native-svg`

Then update the image imports in constants.ts to use SVG instead of PNG:
```typescript
image: require('../../assets/medical/bells_palsy_comparison.svg'),
```

## Option 2: Convert to PNG

### Using ImageMagick (Command Line):
```bash
cd assets/medical
convert bells_palsy_comparison.svg -resize 1600x1200 bells_palsy_comparison.png
convert brain_anatomy_lobes.svg -resize 1600x1200 brain_anatomy_lobes.png
convert lacunar_stroke_diagram.svg -resize 1600x1200 lacunar_stroke_diagram.png
convert stroke_treatment_timeline.svg -resize 1600x1200 stroke_treatment_timeline.png
```

### Using Online Tool:
1. Visit https://cloudconvert.com/svg-to-png
2. Upload each SVG file
3. Convert with dimensions: 1600x1200px (2x for retina)
4. Download and place in assets/medical/

### Using Inkscape:
```bash
inkscape bells_palsy_comparison.svg --export-filename=bells_palsy_comparison.png --export-width=1600
```

## Created Files:
- bells_palsy_comparison.png (Bell's Palsy vs Stroke comparison)
- brain_anatomy_lobes.png (Brain anatomy showing major lobes)
- lacunar_stroke_diagram.png (Lacunar stroke diagram)
- stroke_treatment_timeline.png (Treatment timeline showing critical windows)

## Next Steps:
1. Convert SVGs to PNGs using one of the methods above
2. Uncomment image references in src/utils/constants.ts
3. Test in the app
