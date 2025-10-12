# Stroke Superhero 🦸‍♂️

An interactive educational mobile app that teaches children about stroke symptoms using the BE FAST method through engaging games and storytelling.

## 📱 About

Stroke Superhero is a React Native Expo app designed to educate children about stroke symptoms through:
- **Story Mode**: Follow Sam and Grandma's story as you learn about BE FAST
- **Interactive Games**: Six educational mini-games teaching each BE FAST symptom
- **Superhero Progression**: Unlock equipment and become a certified Stroke Superhero
- **Voice Integration**: Natural voice synthesis for character dialogue
- **Certificates**: Earn a shareable certificate upon completing all challenges

### BE FAST Challenges
- **B**alance - Balance Challenge Game
- **E**yes - Eyes Challenge Game
- **F**ace - Face Detective Game
- **A**rms - Arms Challenge Game
- **S**peech - Speech Challenge Game
- **T**ime - Find the Phone (911) Game

## 🚀 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Expo CLI** (will be installed with dependencies)
- **Expo Go** app on your mobile device (for testing)
  - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
  - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

### For iOS Development (Mac only)
- **Xcode** (latest version from Mac App Store)
- **CocoaPods** - `sudo gem install cocoapods`

### For Android Development
- **Android Studio** with Android SDK
- Configure Android emulator or connect physical device

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd stroke-superhero-expo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

   Or if you prefer yarn:
   ```bash
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

   This will open Expo Dev Tools in your browser.

## 🏃 Running the App

### Development Mode

**Option 1: Using Expo Go (Recommended for quick testing)**
1. Run `npm start`
2. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app
3. The app will load on your device

**Option 2: Using Simulators/Emulators**

For iOS:
```bash
npm run ios
```

For Android:
```bash
npm run android
```

For Web (limited functionality):
```bash
npm run web
```

## 🔨 Building for Production

### Build for iOS

1. **Install EAS CLI** (if not already installed)
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**
   ```bash
   eas login
   ```

3. **Configure and build**
   ```bash
   eas build --platform ios
   ```

### Build for Android

1. **Configure and build**
   ```bash
   eas build --platform android
   ```

2. **For APK (for testing)**
   ```bash
   eas build --platform android --profile preview
   ```

### Local Development Builds

For development builds with custom native modules:
```bash
npx expo run:ios
npx expo run:android
```

## 📁 Project Structure

```
stroke-superhero-expo/
├── assets/                 # Images, sounds, sprites, and other media
│   ├── avatars/           # Character avatars
│   ├── equipment/         # Superhero equipment images
│   ├── medical/           # Medical condition images
│   ├── sounds/            # Audio files
│   └── sprites/           # Character sprite sheets
├── src/
│   ├── components/        # Reusable UI components
│   ├── context/          # React Context providers
│   ├── models/           # Data models and types
│   ├── navigation/       # Navigation configuration
│   ├── screens/          # App screens/pages
│   ├── services/         # Business logic and services
│   ├── theme/            # Design system and theming
│   └── utils/            # Utility functions
├── App.tsx               # App entry point
├── app.json              # Expo configuration
└── package.json          # Dependencies and scripts
```

## 🎮 Key Features

- **6 Educational Mini-Games**: Each teaching a BE FAST symptom
- **Story Mode**: Interactive narrative with Grandma and Sam
- **Superhero Equipment System**: Unlock gear by completing challenges
- **Achievement Tracking**: Badges and certificates
- **Profile System**: Save progress and track high scores
- **Voice Synthesis**: Natural character voices using Cloud TTS
- **Parent Report**: View child's learning progress
- **Colorblind-Friendly**: Accessible design for all users

## 🛠️ Technologies Used

- **React Native** - Cross-platform mobile development
- **Expo** - Development and build tooling
- **TypeScript** - Type-safe development
- **React Navigation** - Screen navigation
- **AsyncStorage** - Local data persistence
- **Expo AV** - Audio playback
- **Expo Speech** - Text-to-speech
- **React Native SVG** - Vector graphics
- **Three.js / React Three Fiber** - 3D graphics (for avatar customization)

## 🐛 Troubleshooting

### Common Issues

**Metro bundler errors:**
```bash
npx expo start --clear
```

**iOS build issues:**
```bash
cd ios && pod install && cd ..
npx expo run:ios
```

**Android build issues:**
```bash
cd android && ./gradlew clean && cd ..
npx expo run:android
```

**Dependency conflicts:**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📝 Scripts

- `npm start` - Start Expo development server
- `npm run ios` - Run on iOS simulator
- `npm run android` - Run on Android emulator
- `npm run web` - Run in web browser
- `eas build` - Build production app with EAS

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

Created for the RU Health Hack - Teaching children about stroke awareness through interactive storytelling.

## 🙏 Acknowledgments

- Inspired by stroke awareness education initiatives
- Built with ❤️ to help save lives through early education
- Special thanks to healthcare professionals for guidance on BE FAST methodology

---

**For questions or support, please open an issue in the repository.**
