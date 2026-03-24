import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { supabase } from '@/constants/supabase';
import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  initialRouteName: 'welcome',
};

SplashScreen.preventAutoHideAsync().catch(() => {
  // Splash can already be controlled by the runtime.
});

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [initialRoute, setInitialRoute] = useState<'/welcome' | '/(tabs)' | null>(null);
  const [isSplashHidden, setIsSplashHidden] = useState(false);

  const hideSplash = useCallback(async () => {
    if (!isAuthReady || isSplashHidden) {
      return;
    }

    await SplashScreen.hideAsync().catch(() => {
      // Ignore hide race conditions during development reloads.
    });

    setIsSplashHidden(true);
  }, [isAuthReady, isSplashHidden]);

  const handleRootLayout = useCallback(() => {
    hideSplash().catch(() => {
      // Ignore layout-related splash timing issues.
    });
  }, [hideSplash]);

  useEffect(() => {
    let isMounted = true;
    let hasResolvedInitialRoute = false;

    const finishBootstrap = async (nextRoute: '/welcome' | '/(tabs)') => {
      if (!isMounted) {
        return;
      }

      setInitialRoute(nextRoute);
      setIsAuthReady(true);
    };

    const routeFromSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
        hasResolvedInitialRoute = true;
        await finishBootstrap('/welcome');
        return;
      }

      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        await supabase.auth.signOut();
        hasResolvedInitialRoute = true;
        await finishBootstrap('/welcome');
        return;
      }

      hasResolvedInitialRoute = true;
      await finishBootstrap('/(tabs)');
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMounted) {
          return;
        }

        if (!hasResolvedInitialRoute) {
          return;
        }

        if (event === 'SIGNED_IN' && session?.user) {
          router.replace('/(tabs)');
        } else if (event === 'SIGNED_OUT') {
          router.replace('/welcome');
        }
      }
    );

    routeFromSession().catch(async (error) => {
      console.error('Error restoring auth session:', error);
      await supabase.auth.signOut();
      hasResolvedInitialRoute = true;
      await finishBootstrap('/welcome');
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (!isAuthReady || !initialRoute) {
      return;
    }

    router.replace(initialRoute);
  }, [initialRoute, isAuthReady, router]);

  if (!isAuthReady) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingContent}>
          <View style={styles.logoShell}>
            <View style={styles.logoHalo} />
            <View style={styles.logoCard}>
              <Image
                source={require('@/assets/images/basket-icon.png')}
                style={styles.logoImage}
                contentFit="contain"
              />
            </View>
          </View>
          <Text style={styles.loadingTitle}>Market Catch</Text>
          <Text style={styles.loadingSubtitle}>Organiza tus compras.</Text>

          <View style={styles.loadingDots}>
            <View style={[styles.dot, styles.dotPrimary]} />
            <View style={[styles.dot, styles.dotSecondary]} />
            <View style={[styles.dot, styles.dotTertiary]} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root} onLayout={handleRootLayout}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="group/[id]" />
        </Stack>
        <StatusBar style="dark" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EDF8F1',
  },
  loadingContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  logoShell: {
    marginBottom: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoHalo: {
    position: 'absolute',
    width: 188,
    height: 188,
    borderRadius: 94,
    backgroundColor: 'rgba(94, 213, 168, 0.18)',
  },
  logoCard: {
    width: 132,
    height: 132,
    borderRadius: BorderRadius.xl,
    backgroundColor: BrandColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  logoImage: {
    width: 84,
    height: 84,
  },
  loadingTitle: {
    fontFamily: Fonts.sans,
    fontSize: 28,
    fontWeight: '700',
    color: BrandColors.text,
    marginBottom: Spacing.sm,
  },
  loadingSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    color: BrandColors.textSecondary,
    marginBottom: Spacing.lg,
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.9,
  },
  dotPrimary: {
    backgroundColor: BrandColors.primary,
  },
  dotSecondary: {
    backgroundColor: BrandColors.secondary,
  },
  dotTertiary: {
    backgroundColor: BrandColors.emerald,
  },
});
