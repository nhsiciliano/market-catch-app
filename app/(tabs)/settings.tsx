import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { supabase } from "@/constants/supabase";
import {
  BorderRadius,
  BrandColors,
  Fonts,
  Shadows,
  Spacing,
} from "@/constants/theme";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (isMounted) {
        setUserEmail(user?.email ?? null);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const avatarLetter = useMemo(() => {
    return userEmail?.trim().charAt(0).toUpperCase() ?? "M";
  }, [userEmail]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error: any) {
      Alert.alert("Error", "No se pudo cerrar la sesión.");
      console.error(error);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Cuenta</Text>
        <Text style={styles.title}>Ajustes</Text>
        <Text style={styles.subtitle}>
          Gestiona tu sesión y revisa la cuenta activa en tu dispositivo.
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{avatarLetter}</Text>
              </View>
              <View style={styles.statusDot} />
            </View>

            <View style={styles.profileTextBlock}>
              <Text style={styles.profileLabel}>Sesión activa</Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {userEmail ?? "Cuenta no disponible"}
              </Text>
              <Text style={styles.profileMeta}>
                Tu sesión permanece guardada en este dispositivo.
              </Text>
            </View>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconShell}>
              <MaterialIcons
                name="email"
                size={18}
                color={BrandColors.primaryDark}
              />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Correo de la cuenta</Text>
              <Text style={styles.infoValue} numberOfLines={1}>
                {userEmail ?? "No disponible"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Seguridad</Text>

          <Pressable style={styles.logoutButton} onPress={handleLogout}>
            <View style={styles.logoutLeft}>
              <View style={styles.logoutIconShell}>
                <MaterialIcons name="logout" size={18} color="#C74D4D" />
              </View>
              <View>
                <Text style={styles.logoutTitle}>Cerrar sesión</Text>
                <Text style={styles.logoutCaption}>
                  Finaliza la sesión actual
                </Text>
              </View>
            </View>

            <MaterialIcons
              name="chevron-right"
              size={20}
              color={BrandColors.textLight}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  eyebrow: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: BrandColors.primaryDark,
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: 30,
    fontWeight: "700",
    color: BrandColors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: BrandColors.textSecondary,
    maxWidth: 320,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.lg,
  },
  profileCard: {
    backgroundColor: BrandColors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: "rgba(94, 213, 168, 0.14)",
    ...Shadows.card,
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrap: {
    position: "relative",
    marginRight: Spacing.md,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: BrandColors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 4,
  },
  avatarText: {
    fontFamily: Fonts.sans,
    fontSize: 26,
    fontWeight: "700",
    color: BrandColors.white,
  },
  statusDot: {
    position: "absolute",
    right: 3,
    bottom: 3,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: BrandColors.emerald,
    borderWidth: 2,
    borderColor: BrandColors.white,
  },
  profileTextBlock: {
    flex: 1,
  },
  profileLabel: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: BrandColors.textLight,
    marginBottom: 6,
  },
  profileEmail: {
    fontFamily: Fonts.sans,
    fontSize: 20,
    fontWeight: "700",
    color: BrandColors.text,
    marginBottom: 6,
  },
  profileMeta: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: BrandColors.textSecondary,
  },
  profileDivider: {
    height: 1,
    backgroundColor: BrandColors.border,
    marginVertical: Spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoIconShell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(94, 213, 168, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    fontWeight: "600",
    color: BrandColors.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    fontWeight: "600",
    color: BrandColors.text,
  },
  sectionBlock: {
    gap: Spacing.sm,
  },
  section: {
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    fontWeight: "600",
    color: BrandColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  logoutButton: {
    backgroundColor: BrandColors.white,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: "rgba(217, 92, 92, 0.18)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...Shadows.card,
  },
  logoutLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  logoutIconShell: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(217, 92, 92, 0.10)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  logoutTitle: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    fontWeight: "600",
    color: "#C74D4D",
    marginBottom: 2,
  },
  logoutCaption: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: BrandColors.textSecondary,
  },
});
