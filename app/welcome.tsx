import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const buttonScale = useSharedValue(1);

  const handleGetStarted = () => {
    router.push('/register');
  };

  const handleLogin = () => {
    router.push('/login');
  };

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const onPressIn = () => {
    buttonScale.value = withSpring(0.96);
  };

  const onPressOut = () => {
    buttonScale.value = withSpring(1);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Hero Image Section */}
      <Animated.View 
        entering={FadeInDown.duration(800).delay(200)}
        style={styles.imageContainer}
      >
        <View style={styles.imageCard}>
          <Image
            source={require('@/assets/images/basket-icon.png')}
            style={styles.basketImage}
            contentFit="contain"
          />
        </View>
      </Animated.View>

      {/* Title & Description */}
      <Animated.View 
        entering={FadeInUp.duration(600).delay(400)}
        style={styles.textContainer}
      >
        <Text style={styles.title}>Market Catch</Text>
        <Text style={styles.subtitle}>
          Gestiona, comparte y completa tu lista de compras de la forma más sencilla.
        </Text>
      </Animated.View>

      {/* Action Buttons */}
      <Animated.View 
        entering={FadeInUp.duration(600).delay(600)}
        style={styles.buttonContainer}
      >
        <AnimatedPressable
          style={[styles.primaryButton, animatedButtonStyle]}
          onPress={handleGetStarted}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
        >
          <Text style={styles.primaryButtonText}>Regístrate</Text>
          <Text style={styles.arrowIcon}>→</Text>
        </AnimatedPressable>

        <Pressable 
          style={styles.loginLink}
          onPress={handleLogin}
        >
          <Text style={styles.loginText}>
            ¿Ya tienes cuenta? <Text style={styles.loginTextBold}>Iniciar Sesión</Text>
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    maxHeight: '45%',
  },
  imageCard: {
    backgroundColor: BrandColors.background,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadows.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  basketImage: {
    width: 200,
    height: 200,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.xl,
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: 32,
    fontWeight: '700',
    color: BrandColors.text,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    color: BrandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  primaryButton: {
    backgroundColor: BrandColors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    ...Shadows.button,
  },
  primaryButtonText: {
    fontFamily: Fonts.sans,
    fontSize: 18,
    fontWeight: '600',
    color: BrandColors.white,
  },
  arrowIcon: {
    fontSize: 20,
    color: BrandColors.white,
    fontWeight: '600',
  },
  loginLink: {
    marginTop: Spacing.lg,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  loginText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
  },
  loginTextBold: {
    fontWeight: '600',
    color: BrandColors.text,
  },
});
