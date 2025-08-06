// App.js - Main React Native App Component
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  StatusBar,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  Animated,
  Platform
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import screens
import DashboardScreen from './screens/DashboardScreen';
import ScannerScreen from './screens/ScannerScreen';
import ProfileScreen from './screens/ProfileScreen';
import AlternativesScreen from './screens/AlternativesScreen';
import WelcomeScreen from './screens/WelcomeScreen';

// Import components
import CustomTabBar from './components/CustomTabBar';
import LoadingScreen from './components/LoadingScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFirstLaunch, setIsFirstLaunch] = useState(false);
  const [userStats, setUserStats] = useState({
    carbonSaved: 0,
    ecoScore: 7.5,
    moneySaved: 0,
    productsScanned: 0
  });

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Check if first launch
      const hasLaunched = await AsyncStorage.getItem('hasLaunched');
      if (!hasLaunched) {
        setIsFirstLaunch(true);
        await AsyncStorage.setItem('hasLaunched', 'true');
      }

      // Load user stats
      const savedStats = await AsyncStorage.getItem('userStats');
      if (savedStats) {
        setUserStats(JSON.parse(savedStats));
      }

      // Initialize default data
      await initializeDefaultData();

      // Simulate loading time for smooth experience
      setTimeout(() => {
        setIsLoading(false);
      }, 2000);

    } catch (error) {
      console.error('Error initializing app:', error);
      setIsLoading(false);
    }
  };

  const initializeDefaultData = async () => {
    try {
      const defaultData = {
        userStats: {
          carbonSaved: 2.4,
          ecoScore: 8.7,
          moneySaved: 450,
          productsScanned: 15,
          alternativesFound: 12,
          streakDays: 5,
          totalImpact: 12.8
        },
        settings: {
          notifications: true,
          autoScan: true,
          preferLocal: true,
          maxPrice: 10000
        },
        achievements: [
          { id: 1, title: 'First Scan', description: 'Scanned your first product', unlocked: true },
          { id: 2, title: 'Eco Warrior', description: 'Saved 10kg CO₂', unlocked: true },
          { id: 3, title: 'Smart Shopper', description: 'Found 10 alternatives', unlocked: true }
        ]
      };

      // Save default data if not exists
      const existingStats = await AsyncStorage.getItem('userStats');
      if (!existingStats) {
        await AsyncStorage.setItem('userStats', JSON.stringify(defaultData.userStats));
        await AsyncStorage.setItem('settings', JSON.stringify(defaultData.settings));
        await AsyncStorage.setItem('achievements', JSON.stringify(defaultData.achievements));
      }

    } catch (error) {
      console.error('Error initializing default data:', error);
    }
  };

  const updateUserStats = async (newStats) => {
    try {
      const updatedStats = { ...userStats, ...newStats };
      setUserStats(updatedStats);
      await AsyncStorage.setItem('userStats', JSON.stringify(updatedStats));
    } catch (error) {
      console.error('Error updating user stats:', error);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isFirstLaunch) {
    return (
      <WelcomeScreen 
        onComplete={() => setIsFirstLaunch(false)}
        userStats={userStats}
        updateUserStats={updateUserStats}
      />
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      <MainTabNavigator userStats={userStats} updateUserStats={updateUserStats} />
    </NavigationContainer>
  );
}

function MainTabNavigator({ userStats, updateUserStats }) {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 25,
          left: 20,
          right: 20,
          elevation: 0,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          height: 70,
        },
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        options={{
          tabBarIcon: '📊',
          tabBarLabel: 'Dashboard'
        }}
      >
        {(props) => (
          <DashboardScreen 
            {...props} 
            userStats={userStats} 
            updateUserStats={updateUserStats} 
          />
        )}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Scanner" 
        options={{
          tabBarIcon: '📱',
          tabBarLabel: 'Scan'
        }}
      >
        {(props) => (
          <ScannerScreen 
            {...props} 
            userStats={userStats} 
            updateUserStats={updateUserStats} 
          />
        )}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Alternatives" 
        options={{
          tabBarIcon: '🌿',
          tabBarLabel: 'Alternatives'
        }}
      >
        {(props) => (
          <AlternativesScreen 
            {...props} 
            userStats={userStats} 
            updateUserStats={updateUserStats} 
          />
        )}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Profile" 
        options={{
          tabBarIcon: '👤',
          tabBarLabel: 'Profile'
        }}
      >
        {(props) => (
          <ProfileScreen 
            {...props} 
            userStats={userStats} 
            updateUserStats={updateUserStats} 
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  gradient: {
    flex: 1
  }
});

// Global styles for consistent theming
export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  gradientContainer: {
    flex: 1
  },
  gradient: {
    flex: 1
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardGradient: {
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16
  },
  button: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600'
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  secondaryButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600'
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50'
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  textCenter: {
    textAlign: 'center'
  },
  mb10: {
    marginBottom: 10
  },
  mb20: {
    marginBottom: 20
  },
  mt10: {
    marginTop: 10
  },
  mt20: {
    marginTop: 20
  },
  px20: {
    paddingHorizontal: 20
  },
  py20: {
    paddingVertical: 20
  },
  flex1: {
    flex: 1
  },
  whiteText: {
    color: 'white'
  },
  boldText: {
    fontWeight: 'bold'
  }
});

// Color theme constants
export const colors = {
  primary: '#4CAF50',
  secondary: '#8BC34A',
  accent: '#FFC107',
  background: '#f8f9fa',
  surface: 'white',
  text: '#333',
  textSecondary: '#666',
  error: '#f44336',
  warning: '#ff9800',
  info: '#2196f3',
  success: '#4caf50',
  gradientStart: '#667eea',
  gradientEnd: '#764ba2'
};