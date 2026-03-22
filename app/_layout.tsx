import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { supabase } from '@/constants/supabase';
import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  initialRouteName: 'welcome',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [isAuthReady, setIsAuthReady] = useState(false);
  const pulse = useSharedValue(0.65);
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.get(),
    transform: [{ scale: 0.96 + pulse.get() * 0.04 }],
  }));

  useEffect(() => {
    pulse.set(
      withRepeat(
        withSequence(withTiming(1, { duration: 700 }), withTiming(0.65, { duration: 700 })),
        -1,
        false
      )
    );
  }, [pulse]);

  useEffect(() => {
    let isMounted = true;

    const routeFromSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
        if (isMounted) {
          router.replace('/welcome');
          setIsAuthReady(true);
        }
        return;
      }

      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        await supabase.auth.signOut();

        if (isMounted) {
          router.replace('/welcome');
          setIsAuthReady(true);
        }
        return;
      }

      if (isMounted) {
        router.replace('/(tabs)');
        setIsAuthReady(true);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) {
          return;
        }

        if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
          router.replace('/(tabs)');
        } else if (event === 'SIGNED_OUT') {
          router.replace('/welcome');
        }

        setIsAuthReady(true);
      }
    );

    routeFromSession().catch(async (error) => {
      console.error('Error restoring auth session:', error);
      await supabase.auth.signOut();

      if (isMounted) {
        router.replace('/welcome');
        setIsAuthReady(true);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (!isAuthReady) {
    return (
      <View style={styles.loadingContainer}>
        <Animated.View entering={FadeIn.duration(250)} style={styles.loadingContent}>
          <Animated.View style={[styles.logoShell, pulseStyle]}>
            <View style={styles.logoHalo} />
            <View style={styles.logoCard}>
              <Image
                source={require('@/assets/images/basket-icon.png')}
                style={styles.logoImage}
                contentFit="contain"
              />
            </View>
          </Animated.View>

          <Text style={styles.loadingTitle}>Market Catch</Text>
          <Text style={styles.loadingSubtitle}>Organiza tus compras.</Text>

          <View style={styles.loadingDots}>
            <Animated.View style={[styles.dot, pulseStyle]} />
            <Animated.View style={[styles.dot, styles.dotSecondary, pulseStyle]} />
            <Animated.View style={[styles.dot, styles.dotTertiary, pulseStyle]} />
          </View>
        </Animated.View>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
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
    backgroundColor: BrandColors.background,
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
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(94, 213, 168, 0.12)',
  },
  logoCard: {
    width: 124,
    height: 124,
    borderRadius: BorderRadius.xl,
    backgroundColor: BrandColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  logoImage: {
    width: 76,
    height: 76,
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
    backgroundColor: BrandColors.primary,
  },
  dotSecondary: {
    backgroundColor: BrandColors.secondary,
  },
  dotTertiary: {
    backgroundColor: BrandColors.emerald,
  },
});
