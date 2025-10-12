import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Share, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { usePlayer } from '../context/PlayerContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme/design';
import { TrophyIcon, CheckIcon, ArrowLeftIcon } from '../components/Icons';
import { CloudTTSService } from '../services/CloudTTSService';

export const CertificateScreen: React.FC = () => {
  const navigation = useNavigation();
  const { profile } = usePlayer();
  const confettiRef = useRef<any>(null);
  const [hasPlayedAudio, setHasPlayedAudio] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Trigger confetti
    if (confettiRef.current) {
      confettiRef.current.start();
    }

    // Animate certificate
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Congratulations speech - only play once
    if (!hasPlayedAudio) {
      setHasPlayedAudio(true);
      CloudTTSService.speakCharacter(
        'sam',
        `Congratulations ${profile?.name}! You are now an official Stroke Superhero! You've learned all the BE FAST signs and can help save lives!`
      );
    }

    return () => {
      CloudTTSService.stop();
    };
  }, [hasPlayedAudio]);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${profile?.name} is now a Stroke Superhero! They completed BE FAST training and can help save lives!`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleViewReport = () => {
    navigation.navigate('ParentReport' as never);
  };

  const handleGoHome = () => {
    CloudTTSService.stop();
    navigation.navigate('Main' as never);
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <LinearGradient colors={[Colors.book.skyBlue, Colors.primary[500]]} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ConfettiCannon
          ref={confettiRef}
          count={200}
          origin={{ x: -10, y: 0 }}
          autoStart={false}
          fadeOut
        />

        {/* Back/Home Button */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoHome}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ArrowLeftIcon size={20} color={Colors.neutral.white} />
              <Text style={styles.backButtonText}>Home</Text>
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.content,
              {
                transform: [{ scale: scaleAnim }],
                opacity: fadeAnim,
              },
            ]}
          >
            {/* Trophy Icon */}
            <View style={styles.trophyContainer}>
              <LinearGradient
                colors={['#FFD700', '#FFA500']}
                style={styles.trophyCircle}
              >
                <TrophyIcon size={64} color={Colors.neutral.white} />
              </LinearGradient>
            </View>

            {/* Certificate */}
            <View style={styles.certificate}>
            <LinearGradient
              colors={['#FFFFFF', '#F5F5F5']}
              style={styles.certificateGradient}
            >
              {/* Decorative border */}
              <View style={styles.certificateBorder} />

              {/* Certificate Content */}
              <View style={styles.certificateContent}>
                <Text style={styles.certificateTitle}>CERTIFICATE OF ACHIEVEMENT</Text>

                <View style={styles.divider} />

                <Text style={styles.certificateText}>This certifies that</Text>

                <Text style={styles.heroName}>{profile?.name}</Text>

                <Text style={styles.certificateText}>has successfully completed</Text>

                <Text style={styles.programName}>BE FAST SUPERHERO TRAINING</Text>

                <View style={styles.badgesContainer}>
                  {['B', 'E', 'F', 'A', 'S', 'T'].map((letter) => (
                    <View key={letter} style={styles.badge}>
                      <LinearGradient
                        colors={[Colors.success, Colors.accent.lime]}
                        style={styles.badgeGradient}
                      >
                        <CheckIcon size={12} color={Colors.neutral.white} />
                        <Text style={styles.badgeLetter}>{letter}</Text>
                      </LinearGradient>
                    </View>
                  ))}
                </View>

                <Text style={styles.certificateText}>
                  and is now certified to help save lives by recognizing stroke symptoms
                </Text>

                <View style={styles.signatureSection}>
                  <View style={styles.signatureLine}>
                    <Text style={styles.signatureText}>{currentDate}</Text>
                    <Text style={styles.signatureLabel}>Date</Text>
                  </View>
                  <View style={styles.signatureLine}>
                    <Text style={styles.signatureText}>Dr. BE FAST</Text>
                    <Text style={styles.signatureLabel}>Stroke Superhero Academy</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleShare}>
              <LinearGradient
                colors={[Colors.book.samHero, Colors.accent.orange]}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>📤 Share Achievement</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={handleViewReport}>
              <LinearGradient
                colors={[Colors.primary[600], Colors.primary[700]]}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>📊 View Parent Report</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
  },
  backButton: {
    width: 100,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.md,
  },
  backButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xl,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
  },
  trophyContainer: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  trophyCircle: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.neutral.white,
    ...Shadows.xl,
  },
  certificate: {
    borderRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    marginBottom: Spacing.md,
    ...Shadows.xl,
  },
  certificateGradient: {
    padding: Spacing.lg,
    position: 'relative',
  },
  certificateBorder: {
    position: 'absolute',
    top: Spacing.base,
    left: Spacing.base,
    right: Spacing.base,
    bottom: Spacing.base,
    borderWidth: 4,
    borderColor: Colors.book.samHero,
    borderRadius: BorderRadius.xl,
    borderStyle: 'solid',
  },
  certificateContent: {
    alignItems: 'center',
    paddingVertical: Spacing.base,
  },
  certificateTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.black,
    color: Colors.book.samHero,
    textAlign: 'center',
    letterSpacing: 1.5,
    marginBottom: Spacing.sm,
  },
  divider: {
    width: 100,
    height: 3,
    backgroundColor: Colors.book.samHero,
    marginVertical: Spacing.sm,
  },
  certificateText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginVertical: 4,
  },
  heroName: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: Typography.fontWeight.black,
    color: Colors.primary[800],
    textAlign: 'center',
    marginVertical: Spacing.sm,
  },
  programName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.book.samHero,
    textAlign: 'center',
    marginVertical: Spacing.sm,
    letterSpacing: 1,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginVertical: Spacing.base,
  },
  badge: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  badgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    gap: 4,
  },
  badgeLetter: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
  signatureSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: Spacing.base,
    gap: Spacing.lg,
  },
  signatureLine: {
    alignItems: 'center',
    flex: 1,
  },
  signatureText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[800],
    fontStyle: 'italic',
    marginBottom: 6,
  },
  signatureLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[500],
    textAlign: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[300],
    paddingTop: 6,
  },
  buttonContainer: {
    marginTop: Spacing.md,
    gap: Spacing.base,
  },
  button: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  buttonGradient: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.black,
    color: Colors.neutral.white,
  },
});
