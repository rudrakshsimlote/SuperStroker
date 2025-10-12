#!/usr/bin/env node

/**
 * Medical Images Creation Script
 *
 * This script creates placeholder medical reference images for the app.
 * These are simple educational placeholders that can be replaced with
 * professional medical illustrations later.
 */

const fs = require('fs');
const path = require('path');

// Create medical directory if it doesn't exist
const medicalDir = path.join(__dirname, '../assets/medical');
if (!fs.existsSync(medicalDir)) {
  fs.mkdirSync(medicalDir, { recursive: true });
  console.log('✅ Created assets/medical directory');
}

// SVG Templates for medical diagrams
const medicalImages = {
  'bells_palsy_comparison.png': {
    svg: `<?xml version="1.0" encoding="UTF-8"?>
<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="800" height="600" fill="#f8f9fa"/>

  <!-- Title -->
  <text x="400" y="40" font-family="Arial, sans-serif" font-size="28" font-weight="bold" text-anchor="middle" fill="#2c3e50">
    Bell's Palsy vs Stroke: Facial Nerve Comparison
  </text>

  <!-- Left Side - Central Lesion (Stroke) -->
  <g>
    <text x="200" y="80" font-family="Arial, sans-serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#e74c3c">
      STROKE (Central)
    </text>

    <!-- Face outline -->
    <ellipse cx="200" cy="250" rx="90" ry="120" fill="#fde8e8" stroke="#333" stroke-width="2"/>

    <!-- Eyes -->
    <circle cx="170" cy="220" r="12" fill="#333"/>
    <circle cx="230" cy="220" r="12" fill="#333"/>

    <!-- Forehead lines (NORMAL - bilateral) -->
    <path d="M 140 180 Q 170 170 200 180" stroke="#27ae60" stroke-width="3" fill="none"/>
    <path d="M 200 180 Q 230 170 260 180" stroke="#27ae60" stroke-width="3" fill="none"/>

    <!-- Mouth (AFFECTED - drooping on right) -->
    <path d="M 160 280 Q 200 270 240 285" stroke="#e74c3c" stroke-width="4" fill="none"/>

    <!-- Labels -->
    <text x="200" y="400" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" fill="#27ae60" font-weight="bold">
      ✓ Forehead SPARED
    </text>
    <text x="200" y="425" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" fill="#e74c3c" font-weight="bold">
      ✗ Lower face affected
    </text>
    <text x="200" y="450" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#666">
      Can raise eyebrows
    </text>
  </g>

  <!-- Right Side - Peripheral Lesion (Bell's Palsy) -->
  <g>
    <text x="600" y="80" font-family="Arial, sans-serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#9b59b6">
      BELL'S PALSY (Peripheral)
    </text>

    <!-- Face outline -->
    <ellipse cx="600" cy="250" rx="90" ry="120" fill="#f0e8f8" stroke="#333" stroke-width="2"/>

    <!-- Eyes -->
    <circle cx="570" cy="220" r="12" fill="#333"/>
    <circle cx="630" cy="220" r="12" fill="#333"/>

    <!-- Forehead (AFFECTED - entire side) -->
    <path d="M 540 180 L 560 190" stroke="#e74c3c" stroke-width="3" fill="none"/>
    <path d="M 640 180 L 660 190" stroke="#27ae60" stroke-width="3" fill="none"/>

    <!-- Mouth (AFFECTED - entire side drooping) -->
    <path d="M 560 280 Q 600 270 640 290" stroke="#e74c3c" stroke-width="4" fill="none"/>

    <!-- Labels -->
    <text x="600" y="400" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" fill="#e74c3c" font-weight="bold">
      ✗ ENTIRE face affected
    </text>
    <text x="600" y="425" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" fill="#e74c3c" font-weight="bold">
      Including forehead
    </text>
    <text x="600" y="450" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#666">
      Cannot raise eyebrow
    </text>
  </g>

  <!-- Bottom explanation -->
  <rect x="50" y="490" width="700" height="90" fill="#e8f4f8" stroke="#3498db" stroke-width="2" rx="8"/>
  <text x="400" y="520" font-family="Arial, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="#2c3e50">
    KEY: Facial nerve (CN VII) innervation
  </text>
  <text x="400" y="545" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#34495e">
    STROKE: Upper face has bilateral brain control → forehead spared
  </text>
  <text x="400" y="565" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#34495e">
    BELL'S PALSY: Facial nerve itself affected → entire half of face paralyzed
  </text>
</svg>`,
    description: 'Bell\'s Palsy vs Stroke comparison'
  },

  'brain_anatomy_lobes.png': {
    svg: `<?xml version="1.0" encoding="UTF-8"?>
<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="800" height="600" fill="#f8f9fa"/>

  <!-- Title -->
  <text x="400" y="40" font-family="Arial, sans-serif" font-size="28" font-weight="bold" text-anchor="middle" fill="#2c3e50">
    Brain Lobes and Their Functions
  </text>

  <!-- Brain outline (lateral view, simplified) -->
  <ellipse cx="350" cy="300" rx="280" ry="180" fill="#fef5e7" stroke="#333" stroke-width="3"/>

  <!-- Frontal Lobe (front/top) -->
  <path d="M 200 200 Q 250 150 320 160 L 320 300 Q 280 250 240 240 Z" fill="#85c1e9" fill-opacity="0.7" stroke="#2874a6" stroke-width="2"/>
  <text x="260" y="210" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#2874a6">Frontal</text>
  <text x="240" y="230" font-family="Arial, sans-serif" font-size="12" fill="#1b4f72">Movement</text>
  <text x="240" y="245" font-family="Arial, sans-serif" font-size="12" fill="#1b4f72">Speech</text>

  <!-- Parietal Lobe (top/middle) -->
  <path d="M 320 160 Q 400 140 480 180 L 420 300 L 320 300 Z" fill="#82e0aa" fill-opacity="0.7" stroke="#229954" stroke-width="2"/>
  <text x="380" y="210" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#229954">Parietal</text>
  <text x="360" y="230" font-family="Arial, sans-serif" font-size="12" fill="#145a32">Sensation</text>
  <text x="360" y="245" font-family="Arial, sans-serif" font-size="12" fill="#145a32">Spatial</text>

  <!-- Temporal Lobe (side/middle) -->
  <path d="M 240 240 Q 240 300 280 350 L 380 350 L 320 300 Z" fill="#f9e79f" fill-opacity="0.7" stroke="#d4ac0d" stroke-width="2"/>
  <text x="280" y="320" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#d4ac0d">Temporal</text>
  <text x="265" y="340" font-family="Arial, sans-serif" font-size="12" fill="#7d6608">Memory</text>

  <!-- Occipital Lobe (back) -->
  <path d="M 480 180 Q 580 200 600 280 Q 580 360 500 380 L 420 300 Z" fill="#d7bde2" fill-opacity="0.7" stroke="#7d3c98" stroke-width="2"/>
  <text x="510" y="290" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#7d3c98">Occipital</text>
  <text x="510" y="310" font-family="Arial, sans-serif" font-size="12" fill="#4a235a">Vision</text>

  <!-- Cerebellum (back/bottom) -->
  <ellipse cx="550" cy="420" rx="60" ry="50" fill="#f5b7b1" fill-opacity="0.7" stroke="#cb4335" stroke-width="2"/>
  <text x="530" y="420" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#cb4335">Cerebellum</text>
  <text x="520" y="435" font-family="Arial, sans-serif" font-size="11" fill="#78281f">Balance</text>

  <!-- Brainstem (bottom) -->
  <rect x="320" y="400" width="80" height="100" rx="15" fill="#ec7063" fill-opacity="0.7" stroke="#c0392b" stroke-width="2"/>
  <text x="340" y="445" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#c0392b">Brainstem</text>
  <text x="330" y="465" font-family="Arial, sans-serif" font-size="11" fill="#641e16">Vital</text>
  <text x="330" y="478" font-family="Arial, sans-serif" font-size="11" fill="#641e16">Functions</text>

  <!-- Legend -->
  <rect x="50" y="490" width="700" height="90" fill="#e8f4f8" stroke="#3498db" stroke-width="2" rx="8"/>
  <text x="400" y="520" font-family="Arial, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="#2c3e50">
    Stroke Location Determines Symptoms
  </text>
  <text x="400" y="545" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#34495e">
    Left brain stroke → Right-side weakness, speech problems
  </text>
  <text x="400" y="565" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#34495e">
    Right brain stroke → Left-side weakness, spatial problems
  </text>
</svg>`,
    description: 'Brain anatomy showing major lobes'
  },

  'lacunar_stroke_diagram.png': {
    svg: `<?xml version="1.0" encoding="UTF-8"?>
<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="800" height="600" fill="#f8f9fa"/>

  <!-- Title -->
  <text x="400" y="40" font-family="Arial, sans-serif" font-size="28" font-weight="bold" text-anchor="middle" fill="#2c3e50">
    Lacunar Strokes: Small Vessel Disease
  </text>

  <!-- Brain cross-section outline -->
  <ellipse cx="400" cy="300" rx="200" ry="180" fill="#fef5e7" stroke="#333" stroke-width="3"/>

  <!-- Deep brain structures -->
  <ellipse cx="400" cy="300" rx="120" ry="100" fill="#e8daef" stroke="#7d3c98" stroke-width="2"/>

  <!-- Small penetrating arteries -->
  <line x1="280" y1="200" x2="340" y2="250" stroke="#e74c3c" stroke-width="3"/>
  <line x1="520" y1="200" x2="460" y2="250" stroke="#e74c3c" stroke-width="3"/>
  <line x1="300" y1="380" x2="350" y2="340" stroke="#e74c3c" stroke-width="3"/>
  <line x1="500" y1="380" x2="450" y2="340" stroke="#e74c3c" stroke-width="3"/>

  <!-- Lacunar infarcts (small dark spots) -->
  <circle cx="370" cy="280" r="12" fill="#2c3e50"/>
  <circle cx="420" cy="310" r="10" fill="#2c3e50"/>
  <circle cx="390" cy="330" r="8" fill="#2c3e50"/>

  <!-- Labels -->
  <text x="340" y="260" font-family="Arial, sans-serif" font-size="14" fill="#e74c3c" font-weight="bold">
    Small arteries
  </text>

  <text x="370" y="250" font-family="Arial, sans-serif" font-size="14" fill="#2c3e50" font-weight="bold">
    ← Lacunar infarcts
  </text>

  <text x="400" y="420" font-family="Arial, sans-serif" font-size="16" text-anchor="middle" fill="#7d3c98" font-weight="bold">
    Deep Brain Structures
  </text>
  <text x="400" y="440" font-family="Arial, sans-serif" font-size="13" text-anchor="middle" fill="#4a235a">
    (Basal ganglia, internal capsule, thalamus)
  </text>

  <!-- Side comparison -->
  <g transform="translate(50, 480)">
    <rect width="320" height="100" fill="#ffe6e6" stroke="#e74c3c" stroke-width="2" rx="8"/>
    <text x="160" y="25" font-family="Arial, sans-serif" font-size="14" font-weight="bold" text-anchor="middle" fill="#e74c3c">
      LARGE VESSEL STROKE
    </text>
    <text x="160" y="45" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#641e16">
      • Affects large brain areas
    </text>
    <text x="160" y="63" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#641e16">
      • Multiple symptoms
    </text>
    <text x="160" y="81" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#641e16">
      • Cortical signs present
    </text>
  </g>

  <g transform="translate(430, 480)">
    <rect width="320" height="100" fill="#e6f7ff" stroke="#3498db" stroke-width="2" rx="8"/>
    <text x="160" y="25" font-family="Arial, sans-serif" font-size="14" font-weight="bold" text-anchor="middle" fill="#2874a6">
      LACUNAR STROKE
    </text>
    <text x="160" y="45" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#154360">
      • Small deep lesions
    </text>
    <text x="160" y="63" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#154360">
      • Pure motor or sensory
    </text>
    <text x="160" y="81" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#154360">
      • Often from high BP
    </text>
  </g>
</svg>`,
    description: 'Lacunar stroke diagram'
  },

  'stroke_treatment_timeline.png': {
    svg: `<?xml version="1.0" encoding="UTF-8"?>
<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="800" height="600" fill="#f8f9fa"/>

  <!-- Title -->
  <text x="400" y="40" font-family="Arial, sans-serif" font-size="28" font-weight="bold" text-anchor="middle" fill="#2c3e50">
    Stroke Treatment Timeline
  </text>
  <text x="400" y="70" font-family="Arial, sans-serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#e74c3c">
    TIME LOST = BRAIN LOST
  </text>

  <!-- Timeline bar -->
  <line x1="100" y1="200" x2="700" y2="200" stroke="#333" stroke-width="4"/>

  <!-- Time markers -->
  <g font-family="Arial, sans-serif" font-size="14" fill="#333">
    <line x1="100" y1="190" x2="100" y2="210" stroke="#333" stroke-width="3"/>
    <text x="100" y="230" text-anchor="middle" font-weight="bold">0h</text>

    <line x1="250" y1="190" x2="250" y2="210" stroke="#333" stroke-width="3"/>
    <text x="250" y="230" text-anchor="middle" font-weight="bold">3h</text>

    <line x1="325" y1="190" x2="325" y2="210" stroke="#333" stroke-width="2"/>
    <text x="325" y="230" text-anchor="middle">4.5h</text>

    <line x1="400" y1="190" x2="400" y2="210" stroke="#333" stroke-width="3"/>
    <text x="400" y="230" text-anchor="middle" font-weight="bold">6h</text>

    <line x1="700" y1="190" x2="700" y2="210" stroke="#333" stroke-width="3"/>
    <text x="700" y="230" text-anchor="middle" font-weight="bold">24h</text>
  </g>

  <!-- Golden Hour -->
  <rect x="100" y="260" width="100" height="80" fill="#ffd700" fill-opacity="0.8" stroke="#f39c12" stroke-width="3" rx="8"/>
  <text x="150" y="290" font-family="Arial, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="#7d6608">
    GOLDEN
  </text>
  <text x="150" y="310" font-family="Arial, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="#7d6608">
    HOUR
  </text>
  <text x="150" y="330" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#5d4e08">
    Best outcome
  </text>

  <!-- tPA Window -->
  <rect x="100" y="360" width="225" height="80" fill="#27ae60" fill-opacity="0.7" stroke="#229954" stroke-width="3" rx="8"/>
  <text x="212" y="390" font-family="Arial, sans-serif" font-size="18" font-weight="bold" text-anchor="middle" fill="white">
    tPA Window
  </text>
  <text x="212" y="410" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="white">
    Clot-busting medication
  </text>
  <text x="212" y="428" font-family="Arial, sans-serif" font-size="13" text-anchor="middle" fill="white">
    IV administration
  </text>

  <!-- Thrombectomy Window -->
  <rect x="100" y="460" width="600" height="80" fill="#3498db" fill-opacity="0.7" stroke="#2874a6" stroke-width="3" rx="8"/>
  <text x="400" y="490" font-family="Arial, sans-serif" font-size="18" font-weight="bold" text-anchor="middle" fill="white">
    Thrombectomy Window (up to 24 hours)
  </text>
  <text x="400" y="513" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="white">
    Mechanical clot removal via catheter
  </text>
  <text x="400" y="533" font-family="Arial, sans-serif" font-size="13" text-anchor="middle" fill="white">
    For large vessel occlusions with salvageable brain tissue
  </text>

  <!-- Clock icon -->
  <circle cx="700" cy="120" r="40" fill="white" stroke="#e74c3c" stroke-width="4"/>
  <line x1="700" y1="120" x2="700" y2="95" stroke="#e74c3c" stroke-width="4"/>
  <line x1="700" y1="120" x2="715" y2="120" stroke="#e74c3c" stroke-width="4"/>

  <!-- Warning -->
  <text x="400" y="570" font-family="Arial, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="#e74c3c">
    ⚠️ CALL 911 IMMEDIATELY - DON'T DELAY! ⚠️
  </text>
</svg>`,
    description: 'Treatment timeline showing critical windows'
  }
};

// Function to save SVG as file
function saveSVG(filename, svg) {
  // For React Native, we'll save as SVG which can be converted to PNG later
  // or used directly with react-native-svg
  const svgPath = path.join(medicalDir, filename.replace('.png', '.svg'));
  fs.writeFileSync(svgPath, svg);
  console.log(`✅ Created ${filename.replace('.png', '.svg')}`);

  // Also create a simple instruction file for PNG conversion
  return svgPath;
}

console.log('\n🎨 Creating Medical Reference Images...\n');

const svgFiles = [];
Object.entries(medicalImages).forEach(([filename, data]) => {
  const svgPath = saveSVG(filename, data.svg);
  svgFiles.push({ name: filename, svg: svgPath, description: data.description });
});

// Create conversion instructions
const instructionsPath = path.join(medicalDir, 'CONVERT_TO_PNG.md');
const instructions = `# Converting SVG to PNG

The medical images have been created as SVG files. To use them in React Native:

## Option 1: Use react-native-svg (Recommended)
Install: \`npm install react-native-svg\`

Then update the image imports in constants.ts to use SVG instead of PNG:
\`\`\`typescript
image: require('../../assets/medical/bells_palsy_comparison.svg'),
\`\`\`

## Option 2: Convert to PNG

### Using ImageMagick (Command Line):
\`\`\`bash
cd assets/medical
convert bells_palsy_comparison.svg -resize 1600x1200 bells_palsy_comparison.png
convert brain_anatomy_lobes.svg -resize 1600x1200 brain_anatomy_lobes.png
convert lacunar_stroke_diagram.svg -resize 1600x1200 lacunar_stroke_diagram.png
convert stroke_treatment_timeline.svg -resize 1600x1200 stroke_treatment_timeline.png
\`\`\`

### Using Online Tool:
1. Visit https://cloudconvert.com/svg-to-png
2. Upload each SVG file
3. Convert with dimensions: 1600x1200px (2x for retina)
4. Download and place in assets/medical/

### Using Inkscape:
\`\`\`bash
inkscape bells_palsy_comparison.svg --export-filename=bells_palsy_comparison.png --export-width=1600
\`\`\`

## Created Files:
${svgFiles.map(f => `- ${f.name} (${f.description})`).join('\n')}

## Next Steps:
1. Convert SVGs to PNGs using one of the methods above
2. Uncomment image references in src/utils/constants.ts
3. Test in the app
`;

fs.writeFileSync(instructionsPath, instructions);
console.log(`\n📝 Created conversion instructions: ${instructionsPath}\n`);

console.log('✨ Medical images created successfully!\n');
console.log('📋 Next steps:');
console.log('   1. Convert SVG files to PNG (see assets/medical/CONVERT_TO_PNG.md)');
console.log('   2. Or install react-native-svg to use SVGs directly');
console.log('   3. Uncomment image references in src/utils/constants.ts');
console.log('   4. Test in the app\n');
