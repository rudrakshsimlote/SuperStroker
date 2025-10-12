import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { GameHubScreen } from '../screens/GameHubScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { BottomTabBar, TabItem } from '../components/BottomTabBar';
import { Colors } from '../theme/design';

const tabs: TabItem[] = [
  {
    key: 'home',
    label: 'Play',
    icon: 'game',
    activeColor: Colors.accent.yellow,
  },
  {
    key: 'discover',
    label: 'Learn',
    icon: 'book',
    activeColor: Colors.accent.yellow,
  },
  {
    key: 'profile',
    label: 'Profile',
    icon: 'user',
    activeColor: Colors.accent.yellow,
  },
];

export const TabNavigator: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return <GameHubScreen onNavigateToProfile={() => setActiveTab('profile')} />;
      case 'discover':
        return <DiscoverScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return <GameHubScreen onNavigateToProfile={() => setActiveTab('profile')} />;
    }
  };

  return (
    <View style={styles.container}>
      {renderScreen()}
      <BottomTabBar tabs={tabs} activeTab={activeTab} onTabPress={setActiveTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
