import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { getEquipmentById } from '../models/SuperheroEquipment';
import { Colors } from '../theme/design';
import { SparkleIcon, BootsIcon, GogglesIcon, CapeIcon } from '../components/Icons';

type EquipmentUnlockRouteParams = {
  equipmentId: string;
  isFlawless: boolean;
  isUpgrade?: boolean; // Upgrading from regular to flawless
};

type RouteParams = RouteProp<{ params: EquipmentUnlockRouteParams }, 'params'>;

export const EquipmentUnlockScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteParams>();
  const { equipmentId, isFlawless, isUpgrade } = route.params;

  const equipment = getEquipmentById(equipmentId);

  const [scaleAnim] = useState(new Animated.Value(0));
  const [rotateAnim] = useState(new Animated.Value(0));
  const [glowAnim] = useState(new Animated.Value(0));
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    // Start animations
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 10,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();

    // Show confetti after a delay
    setTimeout(() => setShowConfetti(true), 500);
  }, []);

  if (!equipment) {
    return null;
  }

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowScale = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  const handleContinue = () => {
    navigation.goBack();
  };

  // Get the appropriate icon component
  const IconComponent = isFlawless
    ? (equipment.FlawlessIconComponent || equipment.IconComponent)
    : equipment.IconComponent;

  const iconColor = isFlawless ? '#FFD93D' : Colors.neutral.white;

  const title = isUpgrade
    ? `${equipment.name} UPGRADED!`
    : isFlawless
    ? `FLAWLESS ${equipment.name.toUpperCase()}!`
    : `${equipment.name.toUpperCase()} UNLOCKED!`;

  const subtitle = isUpgrade
    ? 'Your equipment is now shiny and flawless!'
    : isFlawless
    ? 'Perfect performance! Your equipment is shiny!'
    : 'New superhero equipment earned!';

  return (
    <LinearGradient
      colors={[equipment.color, '#1E3C72']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {showConfetti && (
          <ConfettiCannon
            count={200}
            origin={{ x: Dimensions.get('window').width / 2, y: 0 }}
            autoStart={true}
            fadeOut={true}
          />
        )}

        <View style={styles.content}>
          {/* Equipment Icon */}
          <Animated.View
            style={[
              styles.equipmentContainer,
              {
                transform: [{ scale: scaleAnim }, { rotate: spin }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.glowRing,
                {
                  transform: [{ scale: glowScale }],
                  opacity: glowAnim,
                },
              ]}
            />
            <View style={styles.equipmentCircle}>
              {IconComponent && <IconComponent size={100} color={iconColor} />}
            </View>
          </Animated.View>

          {/* Title */}
          <View style={styles.textContainer}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>

            {isFlawless && (
              <View style={styles.flawlessBadge}>
                <View style={styles.flawlessBadgeContent}>
                  <SparkleIcon size={16} color="#1E3C72" />
                  <Text style={styles.flawlessBadgeText}>FLAWLESS</Text>
                  <SparkleIcon size={16} color="#1E3C72" />
                </View>
              </View>
            )}

            <Text style={styles.description}>{equipment.description}</Text>

            {/* Equipment Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>BEFAST Letter:</Text>
              <Text style={styles.infoValue}>{equipment.letter}</Text>

              <Text style={styles.infoLabel}>Requirement:</Text>
              <Text style={styles.infoValue}>
                {isFlawless ? equipment.flawlessRequirement : equipment.regularRequirement}
              </Text>
            </View>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={['#FFD93D', '#FF6B6B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.continueGradient}
            >
              <Text style={styles.continueText}>CONTINUE</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  equipmentContainer: {
    marginBottom: 40,
  },
  glowRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 217, 61, 0.3)',
    top: -10,
    left: -10,
  },
  equipmentCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 4,
    borderColor: '#FFD93D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.neutral.white,
    textAlign: 'center',
    marginBottom: 12,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 20,
  },
  flawlessBadge: {
    backgroundColor: '#FFD93D',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  flawlessBadgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flawlessBadgeText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E3C72',
  },
  description: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: 30,
  },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFD93D',
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.neutral.white,
    marginTop: 4,
    marginBottom: 8,
  },
  continueButton: {
    width: '100%',
    marginTop: 40,
    borderRadius: 16,
    overflow: 'hidden',
  },
  continueGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  continueText: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.neutral.white,
    letterSpacing: 1,
  },
});
