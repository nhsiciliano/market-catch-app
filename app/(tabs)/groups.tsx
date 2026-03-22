import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { useGroups } from '@/hooks/use-groups';

export default function GroupsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { groups, loading, createGroup, joinGroup } = useGroups();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const handleCreateGroup = useCallback(async () => {
    const name = groupName.trim();
    if (!name) return;

    setSubmitting(true);
    try {
      const result = await createGroup(name);
      if (result) {
        setSelectedGroupId(result.groupId);
        setGroupName('');
        Alert.alert(
          'Lista creada',
          `Tu código para compartir es: ${result.inviteCode}`
        );
      }
    } finally {
      setSubmitting(false);
    }
  }, [createGroup, groupName]);

  const handleJoinGroup = useCallback(async () => {
    const code = inviteCode.trim();
    if (!code) return;

    setSubmitting(true);
    try {
      const joinedGroupId = await joinGroup(code);
      if (joinedGroupId) {
        setSelectedGroupId(joinedGroupId);
        setInviteCode('');
        Alert.alert('Listo', 'Te uniste correctamente a la lista colaborativa.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [inviteCode, joinGroup]);

  const handleShareCode = useCallback(async (code: string) => {
    try {
      await Share.share({
        title: 'Invitacion a lista de compras',
        message: `Te invito a mi lista colaborativa en Market Catch. Usa este codigo: ${code}`,
      });
    } catch (error) {
      console.error('Error sharing code:', error);
      Alert.alert('Error', 'No se pudo compartir el codigo.');
    }
  }, []);

  const handleOpenGroup = useCallback((groupId: string, name: string, code: string) => {
    router.push({
      pathname: '/group/[id]',
      params: { id: groupId, name, inviteCode: code },
    });
  }, [router]);

  const renderGroupItem = useCallback(
    ({ item: group }: { item: (typeof groups)[number] }) => {
      const isActive = group.id === selectedGroupId;

      return (
        <Pressable
          style={[styles.groupCard, isActive && styles.groupCardActive]}
          onPress={() => setSelectedGroupId(group.id)}
        >
          <View style={styles.groupHeaderRow}>
            <Text style={styles.groupName}>{group.name}</Text>
            {isActive && <Text style={styles.activeBadge}>Activa</Text>}
          </View>
          <Text style={styles.groupMeta}>
            Codigo: {group.inviteCode} · {group.memberCount}{' '}
            {group.memberCount === 1 ? 'miembro' : 'miembros'}
          </Text>

          <Pressable style={styles.secondaryButton} onPress={() => handleShareCode(group.inviteCode)}>
            <Text style={styles.secondaryButtonText}>Compartir codigo</Text>
          </Pressable>

          <Pressable
            style={styles.openButton}
            onPress={() => handleOpenGroup(group.id, group.name, group.inviteCode)}
          >
            <Text style={styles.openButtonText}>Abrir lista</Text>
          </Pressable>
        </Pressable>
      );
    },
    [handleOpenGroup, handleShareCode, selectedGroupId]
  );

  const keyExtractor = useCallback((item: (typeof groups)[number]) => item.id, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}> 
      <Text style={styles.title}>Grupos</Text>

      <FlashList
        data={groups}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Crear lista colaborativa</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Casa / Oficina"
                placeholderTextColor={BrandColors.textLight}
                value={groupName}
                onChangeText={setGroupName}
                editable={!submitting}
              />
              <Pressable
                style={[styles.primaryButton, (!groupName.trim() || submitting) && styles.buttonDisabled]}
                onPress={handleCreateGroup}
                disabled={!groupName.trim() || submitting}
              >
                <Text style={styles.primaryButtonText}>Crear lista</Text>
              </Pressable>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Unirme con codigo</Text>
              <TextInput
                style={styles.input}
                placeholder="Codigo de invitacion"
                placeholderTextColor={BrandColors.textLight}
                autoCapitalize="none"
                value={inviteCode}
                onChangeText={setInviteCode}
                editable={!submitting}
              />
              <Pressable
                style={[styles.primaryButton, (!inviteCode.trim() || submitting) && styles.buttonDisabled]}
                onPress={handleJoinGroup}
                disabled={!inviteCode.trim() || submitting}
              >
                <Text style={styles.primaryButtonText}>Unirme</Text>
              </Pressable>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Mis listas</Text>
            </View>
          </>
        }
        renderItem={renderGroupItem}
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={BrandColors.primary} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>👥</Text>
              <Text style={styles.emptyTitle}>Sin listas aun</Text>
              <Text style={styles.emptySubtitle}>
                Crea o unete a una lista para empezar a colaborar en tiempo real.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.background,
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: 28,
    fontWeight: '700',
    color: BrandColors.text,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: BrandColors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  cardTitle: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.text,
    marginBottom: Spacing.sm,
  },
  input: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    color: BrandColors.text,
    borderWidth: 1,
    borderColor: BrandColors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    marginBottom: Spacing.sm,
    backgroundColor: BrandColors.background,
  },
  primaryButton: {
    backgroundColor: BrandColors.primary,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm + 4,
  },
  buttonDisabled: {
    backgroundColor: BrandColors.border,
  },
  primaryButtonText: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    fontWeight: '600',
    color: BrandColors.white,
  },
  sectionHeader: {
    paddingTop: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.textSecondary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: BrandColors.white,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    ...Shadows.card,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontFamily: Fonts.sans,
    fontSize: 18,
    fontWeight: '600',
    color: BrandColors.text,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 20,
  },
  groupCard: {
    backgroundColor: BrandColors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  groupCardActive: {
    borderColor: BrandColors.primary,
    backgroundColor: '#ECFAF4',
  },
  groupHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  groupName: {
    fontFamily: Fonts.sans,
    fontSize: 17,
    fontWeight: '700',
    color: BrandColors.text,
  },
  activeBadge: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.white,
    backgroundColor: BrandColors.primary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  groupMeta: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: BrandColors.textSecondary,
    marginBottom: Spacing.sm,
  },
  secondaryButton: {
    alignSelf: 'flex-start',
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: BrandColors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    backgroundColor: BrandColors.white,
  },
  secondaryButtonText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.text,
  },
  openButton: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    backgroundColor: BrandColors.primary,
  },
  openButtonText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
