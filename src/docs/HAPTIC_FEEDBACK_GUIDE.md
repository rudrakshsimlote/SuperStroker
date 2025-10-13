# Haptic Feedback Implementation Guide

This guide explains how to use the centralized haptic feedback service in the Stroke Superhero app.

## Overview

The `HapticService` provides consistent haptic feedback throughout the app. It automatically handles:
- Platform differences (iOS only)
- Device availability checks
- Error handling with graceful fallbacks

## Basic Usage

### Import the Service
```typescript
import { HapticService } from '../services/HapticService';
```

### Simple Haptic Feedback
```typescript
// Light tap for UI interactions
HapticService.lightTap();

// Medium tap for important actions
HapticService.mediumTap();

// Heavy tap for major events
HapticService.heavyTap();
```

## Game-Specific Feedback

### Balance Game
```typescript
// When player loses balance
HapticService.balanceLoss();

// When player tilts device
HapticService.balanceTilt();
```

### Arms Game
```typescript
// When player shakes device
HapticService.armShake();
```

### Face Detective Game
```typescript
// When player selects correct face
HapticService.faceCorrect();
```

### Speech Game
```typescript
// When speech is recognized
HapticService.speechRecognition();
```

### Time Game
```typescript
// When player finds phone
HapticService.phoneFound();
```

## Navigation Feedback

```typescript
// Tab navigation
HapticService.tabSwitch();

// Screen transitions
HapticService.screenTransition();

// Button presses
HapticService.buttonPress();
```

## Achievement Feedback

```typescript
// Achievement unlocked
HapticService.achievementUnlocked();

// Equipment unlocked
HapticService.equipmentUnlocked();

// Level up
HapticService.levelUp();
```

## Special Effects

```typescript
// Celebration sequence
HapticService.celebration();

// Countdown (3, 2, 1)
HapticService.countdown();

// Game start
HapticService.gameStart();

// Game complete
HapticService.gameComplete();
```

## Using the Hook

For buttons and interactive elements, use the `useHapticButton` hook:

```typescript
import { useHapticButton } from '../hooks/useHapticButton';

const MyComponent = () => {
  const { lightPress, successPress, buttonPress } = useHapticButton();

  const handleButtonPress = () => {
    lightPress(); // Add haptic feedback
    // Your button logic here
  };

  const handleSuccessAction = () => {
    successPress(); // Success haptic feedback
    // Your success logic here
  };

  const handleGenericPress = () => {
    buttonPress('medium'); // Generic with type
    // Your logic here
  };

  return (
    <TouchableOpacity onPress={handleButtonPress}>
      <Text>Press Me</Text>
    </TouchableOpacity>
  );
};
```

## Best Practices

1. **Use appropriate feedback types**:
   - `lightTap()` for UI interactions
   - `mediumTap()` for important actions
   - `heavyTap()` for major events
   - `success()` for positive outcomes
   - `error()` for mistakes

2. **Don't overuse haptics**: Too many haptic events can be overwhelming

3. **Use game-specific methods** when available for better contextual feedback

4. **Test on device**: Haptics only work on physical devices, not simulators

## Implementation Examples

### Button with Haptic Feedback
```typescript
const MyButton = ({ onPress, title }) => {
  const handlePress = () => {
    HapticService.buttonPress();
    onPress();
  };

  return (
    <TouchableOpacity onPress={handlePress}>
      <Text>{title}</Text>
    </TouchableOpacity>
  );
};
```

### Game Interaction with Contextual Feedback
```typescript
const handleCorrectAnswer = () => {
  HapticService.success();
  setScore(prev => prev + 100);
  // Continue with game logic
};

const handleWrongAnswer = () => {
  HapticService.error();
  setLives(prev => prev - 1);
  // Continue with game logic
};
```

### Achievement with Celebration
```typescript
const unlockAchievement = (achievement) => {
  HapticService.achievementUnlocked();
  showAchievementNotification(achievement);
  // Continue with achievement logic
};
```

## Service Configuration

The service can be configured:

```typescript
// Disable haptics (e.g., in settings)
HapticService.setEnabled(false);

// Re-enable haptics
HapticService.setEnabled(true);
```

## Platform Support

- **iOS**: Full haptic feedback support
- **Android**: Graceful fallback (no haptics)
- **Web**: Graceful fallback (no haptics)

The service automatically detects platform capabilities and handles errors gracefully.
