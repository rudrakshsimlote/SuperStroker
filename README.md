# 🦸‍♂️ Stroke Superhero

<div align="center">
  <img src="assets/icon.png" alt="Stroke Superhero Logo" width="120" height="120">
  
  **An interactive educational mobile app that teaches children about stroke symptoms using the BE FAST method through engaging games and storytelling.**

  [![React Native](https://img.shields.io/badge/React%20Native-0.81.4-blue.svg)](https://reactnative.dev/)
  [![Expo](https://img.shields.io/badge/Expo-~54.0.13-black.svg)](https://expo.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-~5.9.2-blue.svg)](https://www.typescriptlang.org/)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  
  [🎮 Live Demo](#-demo) • [📱 Features](#-features) • [🚀 Quick Start](#-quick-start) • [🏗️ Architecture](#️-architecture)
</div>

---

## 🎯 About

Stroke Superhero transforms critical health education into an engaging adventure. Children become superheroes learning to recognize stroke symptoms through the medically-approved **BE FAST** method, potentially saving lives through early recognition.

> **Impact**: Stroke is the 5th leading cause of death in the US. Teaching children to recognize symptoms creates future health advocates who can identify emergencies and get help quickly.

## 🎮 Demo

<!-- Add screenshots or demo video here -->
*Coming soon: Demo video and screenshots*

## ✨ Features

### 🎲 Interactive Learning Games
- **B**alance Challenge - Tilt-based balance game using device accelerometer
- **E**yes Vision Test - Visual recognition and tracking exercises  
- **F**ace Detective - Facial drooping identification game
- **A**rms Strength Test - Device shake mechanics for arm weakness detection
- **S**peech Challenge - Voice recognition for speech difficulty assessment
- **T**ime Challenge - Emergency response simulation (Find phone + Call 911)

### 🦸‍♀️ Superhero Progression System
- **Equipment Unlocks** - Earn boots, goggles, and capes by completing challenges
- **Achievement Badges** - Track progress with visual rewards
- **Certificates** - Shareable completion certificates
- **Hero Ranks** - Progress from Trainee to Certified Stroke Superhero

### 🎭 Story Mode
- **Interactive Narrative** - Follow Sam and Grandma's story
- **Character Voices** - Professional TTS with OpenAI integration
- **Animated Characters** - Custom sprite animations and 3D avatars
- **Educational Context** - Learn symptoms through relatable scenarios

### 🎨 User Experience
- **Haptic Feedback** - Comprehensive tactile feedback system
- **Colorblind-Friendly** - Accessible design for all users
- **Voice Integration** - Natural character dialogue and narration
- **Parent Dashboard** - Progress tracking for families
- **Offline Support** - Core games work without internet

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/stroke-superhero-expo.git
   cd stroke-superhero-expo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   ```bash
   # iOS
   npm run ios
   
   # Android  
   npm run android
   
   # Web (limited functionality)
   npm run web
   ```

### Optional: OpenAI TTS Setup
For professional voice quality, add your OpenAI API key:

1. Create `src/config/tts-config.ts`:
   ```typescript
   export const TTS_CONFIG = {
     OPENAI_API_KEY: 'your-openai-api-key-here'
   };
   ```

2. The app gracefully falls back to device TTS if no key is provided.

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React Native with Expo
- **Language**: TypeScript for type safety
- **Navigation**: React Navigation 7
- **Animations**: React Native Animated API
- **Audio**: Expo Audio (migrated from deprecated expo-av)
- **Voice**: Expo Speech + OpenAI TTS
- **3D Graphics**: Three.js with React Three Fiber
- **Storage**: AsyncStorage for local persistence
- **Sensors**: Expo Sensors for device interaction

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── Icons.tsx       # SVG icon components
│   ├── SuperheroAvatar.tsx
│   └── AchievementNotification.tsx
├── screens/            # App screens and games
│   ├── GameHubScreen.tsx
│   ├── BalanceChallengeGame.tsx
│   └── FaceDetectiveGame.tsx
├── services/           # Business logic
│   ├── CloudTTSService.ts
│   ├── HapticService.ts
│   └── ProgressService.ts
├── context/            # React Context providers
├── hooks/              # Custom React hooks
├── models/             # TypeScript interfaces
├── navigation/         # Navigation configuration
├── theme/              # Design system
└── utils/              # Helper functions
```

### Key Design Patterns
- **Service Layer**: Centralized business logic (TTS, Haptics, Progress)
- **Context API**: Global state management for user progress
- **Custom Hooks**: Reusable logic (haptic feedback, audio cleanup)
- **Component Composition**: Modular, reusable UI components
- **Type Safety**: Comprehensive TypeScript coverage

## 🎮 Game Mechanics

### Balance Challenge
- **Accelerometer Integration**: Real device tilt detection
- **Progressive Difficulty**: Increasing challenge over time
- **Visual Feedback**: Character animations respond to player input
- **Haptic Response**: Tactile feedback for balance loss

### Face Detective
- **Image Recognition**: Identify facial drooping in medical imagery
- **Educational Content**: Learn to spot stroke symptoms
- **Immediate Feedback**: Correct/incorrect response handling
- **Progress Tracking**: Accuracy and speed metrics

### Speech Challenge
- **Voice Recognition**: Detect speech clarity and pronunciation
- **Phrase Repetition**: Practice common phrases for assessment
- **Audio Analysis**: Real-time speech pattern evaluation
- **Accessibility**: Visual feedback for hearing-impaired users

## 🎨 Design System

### Accessibility First
- **Colorblind-Safe Palette**: Carefully chosen colors for visibility
- **High Contrast Mode**: Enhanced visibility options
- **Large Touch Targets**: Minimum 44px interactive areas
- **Screen Reader Support**: Proper ARIA labels and descriptions

### Haptic Feedback
- **Contextual Vibrations**: Different patterns for different actions
- **Game-Specific Feedback**: Tailored haptics for each mini-game
- **Platform Optimization**: iOS-focused with graceful Android fallback
- **User Control**: Ability to disable haptics in settings

## 🏥 Medical Accuracy

### BE FAST Method
The app teaches the medically-approved BE FAST stroke recognition method:
- **B**alance - Loss of balance, coordination, dizziness
- **E**yes - Vision loss or changes
- **F**ace - Facial drooping or numbness
- **A**rms - Arm weakness or numbness
- **S**peech - Speech difficulty or slurred speech
- **T**ime - Time to call emergency services

### Educational Validation
- Based on American Stroke Association guidelines
- Age-appropriate content for children 6-12
- Simplified medical concepts without losing accuracy
- Focus on recognition rather than diagnosis

## 🚀 Performance

### Optimization Strategies
- **Lazy Loading**: Components and screens loaded on demand
- **Image Optimization**: Compressed assets with appropriate formats
- **Animation Performance**: Native driver usage for smooth animations
- **Memory Management**: Proper cleanup of audio and sensor subscriptions
- **Bundle Size**: Optimized dependencies and tree-shaking

### Metrics
- **App Size**: ~50MB (including assets)
- **Cold Start**: <3 seconds on modern devices
- **Game Performance**: 60fps animations on target devices
- **Memory Usage**: <100MB during gameplay

## 🧪 Testing

### Test Coverage
- **Unit Tests**: Service layer and utility functions
- **Component Tests**: React Native Testing Library
- **Integration Tests**: Game flow and user journeys
- **E2E Tests**: Critical user paths

### Quality Assurance
- **ESLint + Prettier**: Code formatting and linting
- **TypeScript**: Compile-time error checking
- **Manual Testing**: Device testing on iOS and Android
- **Accessibility Testing**: Screen reader and contrast validation

## 📈 Future Roadmap

### Short-term Goals
- [ ] **Multiplayer Mode**: Family learning sessions
- [ ] **Additional Languages**: Spanish, French localization
- [ ] **Advanced Analytics**: Detailed learning progress tracking
- [ ] **Offline Mode**: Full functionality without internet

### Long-term Vision
- [ ] **Healthcare Integration**: Partner with medical institutions
- [ ] **Teacher Dashboard**: Classroom management tools
- [ ] **Research Platform**: Anonymous data for stroke research
- [ ] **AR Features**: Augmented reality stroke recognition

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **American Stroke Association** - BE FAST methodology
- **Healthcare Professionals** - Medical accuracy validation
- **RU Health Hack** - Initial development platform
- **Open Source Community** - Amazing tools and libraries

---

<div align="center">
  <strong>Built with ❤️ to help save lives through early education</strong>
  
  [⭐ Star this repo](https://github.com/yourusername/stroke-superhero-expo) • [🐛 Report Bug](https://github.com/yourusername/stroke-superhero-expo/issues) • [💡 Request Feature](https://github.com/yourusername/stroke-superhero-expo/issues)
</div>