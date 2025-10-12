import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { AchievementNotification, Achievement } from '../components/AchievementNotification';

interface AchievementNotificationContextType {
  showAchievement: (achievement: Achievement) => void;
  showAchievements: (achievements: Achievement[]) => void;
}

const AchievementNotificationContext = createContext<AchievementNotificationContextType | undefined>(
  undefined
);

interface AchievementNotificationProviderProps {
  children: ReactNode;
}

export const AchievementNotificationProvider: React.FC<AchievementNotificationProviderProps> = ({
  children,
}) => {
  const [queue, setQueue] = useState<Achievement[]>([]);
  const [currentAchievement, setCurrentAchievement] = useState<Achievement | null>(null);
  const [isShowing, setIsShowing] = useState(false);

  const showNext = useCallback(() => {
    if (queue.length > 0 && !isShowing) {
      const [next, ...rest] = queue;
      setCurrentAchievement(next);
      setIsShowing(true);
      setQueue(rest);
    }
  }, [queue, isShowing]);

  const handleDismiss = useCallback(() => {
    setIsShowing(false);
    setCurrentAchievement(null);

    // Show next achievement after a short delay
    setTimeout(() => {
      showNext();
    }, 500);
  }, [showNext]);

  const showAchievement = useCallback((achievement: Achievement) => {
    if (isShowing) {
      // Add to queue if currently showing
      setQueue((prev) => [...prev, achievement]);
    } else {
      // Show immediately
      setCurrentAchievement(achievement);
      setIsShowing(true);
    }
  }, [isShowing]);

  const showAchievements = useCallback((achievements: Achievement[]) => {
    if (achievements.length === 0) return;

    if (isShowing) {
      // Add all to queue
      setQueue((prev) => [...prev, ...achievements]);
    } else {
      // Show first immediately, queue the rest
      const [first, ...rest] = achievements;
      setCurrentAchievement(first);
      setIsShowing(true);
      setQueue((prev) => [...prev, ...rest]);
    }
  }, [isShowing]);

  // Check if we should show next item when queue changes
  React.useEffect(() => {
    if (!isShowing && queue.length > 0) {
      showNext();
    }
  }, [isShowing, queue, showNext]);

  const value: AchievementNotificationContextType = {
    showAchievement,
    showAchievements,
  };

  return (
    <AchievementNotificationContext.Provider value={value}>
      {children}

      {/* Notification overlay */}
      <View style={styles.notificationContainer} pointerEvents="box-none">
        {currentAchievement && (
          <AchievementNotification
            achievement={currentAchievement}
            visible={isShowing}
            onDismiss={handleDismiss}
          />
        )}
      </View>
    </AchievementNotificationContext.Provider>
  );
};

const styles = StyleSheet.create({
  notificationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
  },
});

export const useAchievementNotification = (): AchievementNotificationContextType => {
  const context = useContext(AchievementNotificationContext);
  if (context === undefined) {
    throw new Error(
      'useAchievementNotification must be used within an AchievementNotificationProvider'
    );
  }
  return context;
};
