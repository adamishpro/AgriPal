/**
 * app/_layout.tsx — Root Expo Router layout
 *
 * Guards the main app behind authentication + onboarding completion.
 * Wraps everything in AuthProvider so all screens have auth context.
 *
 * Route structure:
 *   app/
 *     _layout.tsx          ← this file (AuthProvider + route guard)
 *     (onboarding)/
 *       index.tsx          → WelcomeScreen
 *       discover.tsx       → DiscoverScreen
 *       role.tsx           → RoleScreen
 *       account.tsx        → AccountScreen
 *       otp.tsx            → OTPScreen (phone verification)
 *       setup.tsx          → FarmSetupScreen
 *       livestock.tsx      → LivestockScreen
 *     (app)/
 *       _layout.tsx        → Bottom nav / drawer layout
 *       index.tsx          → Dashboard (AgriPalDashboard)
 *       livestock.tsx      → Livestock module
 *       marketplace.tsx    → Marketplace
 *       ...etc
 */

import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './onboarding';

function RouteGuard() {
  const { user, isLoading, onboardingComplete } = useAuth();
  const router   = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const inOnboarding = segments[0] === '(onboarding)';
    const inApp        = segments[0] === '(app)';

    if (!user) {
      // Not logged in → onboarding
      if (!inOnboarding) router.replace('/(onboarding)');
    } else if (!onboardingComplete) {
      // Logged in but onboarding not done → farm setup
      if (!inOnboarding) router.replace('/(onboarding)/setup');
    } else {
      // Fully onboarded → main app
      if (!inApp) router.replace('/(app)');
    }
  }, [user, isLoading, onboardingComplete, segments]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#061610' }}>
        <ActivityIndicator color="#74C69D" size="large" />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RouteGuard />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
