#!/usr/bin/env node

/**
 * SVG to PNG Converter
 * Uses sharp library to convert SVG medical images to PNG
 */

const fs = require('fs');
const path = require('path');

// Simple canvas-based converter for SVG to PNG
async function convertSVGtoPNG() {
  const medicalDir = path.join(__dirname, '../assets/medical');

  const svgFiles = [
    'bells_palsy_comparison.svg',
    'brain_anatomy_lobes.svg',
    'lacunar_stroke_diagram.svg',
    'stroke_treatment_timeline.svg'
  ];

  console.log('\n🔄 Converting SVG files to PNG...\n');
  console.log('Note: This requires a SVG-to-PNG converter.\n');
  console.log('Options:');
  console.log('1. Use online converter: https://cloudconvert.com/svg-to-png');
  console.log('2. Install sharp: npm install sharp');
  console.log('3. Use Inkscape: brew install inkscape\n');

  // Check if sharp is available
  let sharp;
  try {
    sharp = require('sharp');
    console.log('✅ Sharp library found! Converting...\n');

    for (const svgFile of svgFiles) {
      const svgPath = path.join(medicalDir, svgFile);
      const pngPath = path.join(medicalDir, svgFile.replace('.svg', '.png'));

      try {
        // Read SVG file
        const svgBuffer = fs.readFileSync(svgPath);

        // Convert to PNG
        await sharp(svgBuffer)
          .resize(1600, 1200)
          .png()
          .toFile(pngPath);

        console.log(`✅ Created ${svgFile.replace('.svg', '.png')}`);
      } catch (err) {
        console.log(`⚠️  Could not convert ${svgFile}: ${err.message}`);
      }
    }

    console.log('\n✨ PNG conversion complete!\n');
    return true;
  } catch (err) {
    console.log('📦 Sharp not installed. Installing...\n');
    return false;
  }
}

convertSVGtoPNG().then(success => {
  if (!success) {
    console.log('\n💡 To convert automatically:');
    console.log('   npm install sharp');
    console.log('   node scripts/convert-svg-to-png.js\n');
  }
});
