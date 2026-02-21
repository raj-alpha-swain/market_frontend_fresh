import React, { useState, useEffect } from 'react';
import { StatusBar, ActivityIndicator, View, StyleSheet } from 'react-native';
import LandingScreen from './LandingScreen';
import LoginScreen from './LoginScreen';
import AdminHomeScreen from './AdminHomeScreen';
import BuyerHomeScreen from './BuyerHomeScreen';
import { AuthService } from './services';
import { COLORS } from './constants';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('loading');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const loggedIn = await AuthService.isLoggedIn();
      if (loggedIn) {
        const user = await AuthService.getUserData();
        setUserData(user);
        setIsLoggedIn(true);
        setCurrentScreen('home');
      } else {
        setCurrentScreen('landing');
      }
    } catch (error) {
      console.error('Error checking login status:', error);
      setCurrentScreen('landing');
    }
  };

  const handleLogin = async (user) => {
    setUserData(user);
    setIsLoggedIn(true);
    setCurrentScreen('home');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserData(null);
    setCurrentScreen('landing');
  };

  const handleNavigate = (screen) => {
    setCurrentScreen(screen);
  };

  if (currentScreen === 'loading') {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (currentScreen === 'landing') {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.secondary} />
        <LandingScreen onNavigate={handleNavigate} />
      </>
    );
  }

  if (currentScreen === 'login' || currentScreen === 'signup') {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.secondary} />
        <LoginScreen
          onLogin={handleLogin}
          initialMode={currentScreen}
          onBack={() => setCurrentScreen('landing')}
        />
      </>
    );
  }

  if (isLoggedIn && userData) {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.secondary} />
        {userData.role === 'ADMIN' ? (
          <AdminHomeScreen onLogout={handleLogout} />
        ) : (
          <BuyerHomeScreen onLogout={handleLogout} />
        )}
      </>
    );
  }

  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});
