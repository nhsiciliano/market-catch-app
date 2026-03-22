import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { supabase } from '@/constants/supabase';
import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type AuthStep = 'email' | 'otp';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<AuthStep>('email');
  const [loading, setLoading] = useState(false);
  const otpInputRef = useRef<TextInput>(null);
  const buttonScale = useSharedValue(1);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidOtp = otp.length === 6;

  const handleSendCode = async () => {
    Keyboard.dismiss();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: false, // Login only — don't create new accounts
        },
      });

      if (error) throw error;

      setStep('otp');
      setTimeout(() => otpInputRef.current?.focus(), 300);
      Alert.alert(
        'Código enviado',
        `Hemos enviado un código de verificación a ${email.trim()}`
      );
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      let msg = 'No pudimos enviar el código. Intenta de nuevo.';
      if (error.message?.includes('rate limit')) {
        msg = 'Demasiados intentos. Espera un momento antes de volver a intentar.';
      } else if (error.message?.includes('not found') || error.message?.includes('Signups not allowed')) {
        msg = 'No hay una cuenta con este email. ¿Quieres registrarte?';
      }
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    Keyboard.dismiss();
    setLoading(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp,
        type: 'email',
      });

      if (error) throw error;

      // Auth state change in _layout.tsx will handle navigation
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      let msg = 'El código es incorrecto o ha expirado.';
      if (error.message?.includes('expired')) {
        msg = 'El código ha expirado. Solicita uno nuevo.';
      }
      Alert.alert('Error', msg);
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    router.push('/register');
  };

  const handleGoBack = () => {
    setStep('email');
    setOtp('');
  };

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.get() }],
  }));

  const onPressIn = () => {
    buttonScale.set(withSpring(0.96));
  };

  const onPressOut = () => {
    buttonScale.set(withSpring(1));
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="always"
          contentInset={{ bottom: insets.bottom }}
          scrollIndicatorInsets={{ bottom: insets.bottom }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header with Logo */}
          <Animated.View
            entering={FadeInDown.duration(600).delay(100)}
            style={styles.headerContainer}
          >
            <View style={styles.logoContainer}>
              <Image
                source={require('@/assets/images/basket-icon.png')}
                style={styles.logoImage}
                contentFit="contain"
              />
            </View>
            <Text style={styles.brandTitle}>Market Catch</Text>
            <Text style={styles.brandSubtitle}>Tu lista, tu mercado</Text>
          </Animated.View>

          {/* Form Section */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(200)}
            style={styles.formContainer}
          >
            {step === 'email' ? (
              <>
                <Text style={styles.welcomeTitle}>Iniciar sesión</Text>
                <Text style={styles.welcomeSubtitle}>
                  Ingresa tu email para recibir un código de verificación
                </Text>

                {/* Email Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Correo electrónico</Text>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputIcon}>✉️</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="tu@email.com"
                      placeholderTextColor={BrandColors.textLight}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={email}
                      onChangeText={setEmail}
                      returnKeyType="done"
                      onSubmitEditing={isValidEmail ? handleSendCode : undefined}
                    />
                  </View>
                </View>

                {/* Info */}
                <View style={styles.infoContainer}>
                  <Text style={styles.infoIcon}>🔐</Text>
                  <Text style={styles.infoText}>
                    Recibirás un código de 6 dígitos en tu email para verificar tu identidad. Sin contraseñas.
                  </Text>
                </View>

                {/* Send Code Button */}
                <AnimatedPressable
                  style={[
                    styles.primaryButton,
                    animatedButtonStyle,
                    (!isValidEmail || loading) && styles.primaryButtonDisabled,
                  ]}
                  onPress={handleSendCode}
                  onPressIn={onPressIn}
                  onPressOut={onPressOut}
                  disabled={!isValidEmail || loading}
                >
                  {loading ? (
                    <ActivityIndicator color={BrandColors.white} />
                  ) : (
                    <>
                      <Text style={styles.primaryButtonText}>Enviar código</Text>
                      <Text style={styles.arrowIcon}>→</Text>
                    </>
                  )}
                </AnimatedPressable>
              </>
            ) : (
              <>
                <Text style={styles.welcomeTitle}>Verificar código</Text>
                <Text style={styles.welcomeSubtitle}>
                  Ingresa el código de 6 dígitos que enviamos a{'\n'}
                  <Text style={{ fontWeight: '600', color: BrandColors.text }}>{email}</Text>
                </Text>

                {/* OTP Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Código de verificación</Text>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputIcon}>🔢</Text>
                    <TextInput
                      ref={otpInputRef}
                      style={[styles.textInput, styles.otpInput]}
                      placeholder="000000"
                      placeholderTextColor={BrandColors.textLight}
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otp}
                      onChangeText={setOtp}
                      returnKeyType="done"
                      onSubmitEditing={isValidOtp ? handleVerifyCode : undefined}
                    />
                  </View>
                </View>

                {/* Verify Button */}
                <AnimatedPressable
                  style={[
                    styles.primaryButton,
                    animatedButtonStyle,
                    (!isValidOtp || loading) && styles.primaryButtonDisabled,
                  ]}
                  onPress={handleVerifyCode}
                  onPressIn={onPressIn}
                  onPressOut={onPressOut}
                  disabled={!isValidOtp || loading}
                >
                  {loading ? (
                    <ActivityIndicator color={BrandColors.white} />
                  ) : (
                    <>
                      <Text style={styles.primaryButtonText}>Verificar</Text>
                      <Text style={styles.arrowIcon}>→</Text>
                    </>
                  )}
                </AnimatedPressable>

                {/* Resend / Change email */}
                <View style={styles.otpActionsContainer}>
                  <Pressable onPress={handleSendCode} disabled={loading}>
                    <Text style={styles.otpActionText}>Reenviar código</Text>
                  </Pressable>
                  <Pressable onPress={handleGoBack}>
                    <Text style={styles.otpActionText}>Cambiar email</Text>
                  </Pressable>
                </View>
              </>
            )}
          </Animated.View>
        </ScrollView>

        {/* Footer */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(400)}
          style={styles.footerContainer}
        >
          <Pressable onPress={handleRegister} disabled={loading}>
            <Text style={styles.footerText}>
              ¿No tienes una cuenta? <Text style={styles.footerLink}>Regístrate</Text>
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
  },
  headerContainer: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    backgroundColor: BrandColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  logoImage: {
    width: 48,
    height: 48,
  },
  brandTitle: {
    fontFamily: Fonts.sans,
    fontSize: 28,
    fontWeight: '700',
    color: BrandColors.text,
    marginBottom: Spacing.xs,
  },
  brandSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
  },
  formContainer: {
    flex: 1,
    paddingTop: Spacing.xl,
  },
  welcomeTitle: {
    fontFamily: Fonts.sans,
    fontSize: 24,
    fontWeight: '700',
    color: BrandColors.text,
    marginBottom: Spacing.xs,
  },
  welcomeSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    fontWeight: '500',
    color: BrandColors.text,
    marginBottom: Spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  inputIcon: {
    fontSize: 18,
    marginRight: Spacing.sm,
  },
  textInput: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 16,
    color: BrandColors.text,
    height: '100%',
  },
  otpInput: {
    letterSpacing: 8,
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoContainer: {
    flexDirection: 'row',
    backgroundColor: BrandColors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: BrandColors.textSecondary,
    lineHeight: 18,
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
  primaryButtonDisabled: {
    backgroundColor: BrandColors.border,
    shadowOpacity: 0,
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
  otpActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  otpActionText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    fontWeight: '500',
    color: BrandColors.primary,
  },
  footerContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    backgroundColor: BrandColors.white,
  },
  footerText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
  },
  footerLink: {
    fontWeight: '600',
    color: BrandColors.primary,
  },
});
