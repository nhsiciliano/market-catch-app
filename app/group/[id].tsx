import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddProductModal } from '@/components/add-product-modal';
import { ProductCard } from '@/components/product-card';
import { SwipeableProductRow } from '@/components/swipeable-product-row';
import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { useGroupProducts } from '@/hooks/use-group-products';
import { useGroups } from '@/hooks/use-groups';
import { Product } from '@/types/product';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function GroupListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; name?: string; inviteCode?: string }>();
  const [activeTab, setActiveTab] = useState<'pendientes' | 'canasta'>('pendientes');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const fabScale = useSharedValue(1);
  const { groups } = useGroups();

  const groupId = (Array.isArray(params.id) ? params.id[0] : params.id) ?? '';

  const group = useMemo(() => {
    const fromQueryName = Array.isArray(params.name) ? params.name[0] : params.name;
    const fromQueryCode = Array.isArray(params.inviteCode) ? params.inviteCode[0] : params.inviteCode;

    const fromGroups = groups.find((item) => item.id === groupId);
    if (fromGroups) return fromGroups;

    if (!groupId || !fromQueryName || !fromQueryCode) return null;

    return {
      id: groupId,
      name: fromQueryName,
      inviteCode: fromQueryCode,
      createdBy: '',
      memberCount: 0,
      createdAt: Date.now(),
    };
  }, [groupId, groups, params.inviteCode, params.name]);

  const {
    products,
    loading,
    addProduct,
    updateProduct,
    toggleProduct,
    deleteProduct,
  } = useGroupProducts(groupId);

  const pendientes = products.filter((product) => !product.inCart);
  const enCanasta = products.filter((product) => product.inCart);
  const currentItems = activeTab === 'pendientes' ? pendientes : enCanasta;

  const handleAddProduct = useCallback(
    async (data: Parameters<typeof addProduct>[0]) => {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
      } else {
        await addProduct(data);
      }

      setEditingProduct(null);
      setShowAddModal(false);
    },
    [addProduct, editingProduct, updateProduct]
  );

  const handleCloseModal = useCallback(() => {
    setEditingProduct(null);
    setShowAddModal(false);
  }, []);

  const handleEdit = useCallback((product: Product) => {
    setEditingProduct(product);
    setShowAddModal(true);
  }, []);

  const handleDelete = useCallback((id: string) => {
    Alert.alert(
      'Eliminar producto',
      'Estas seguro de que quieres eliminar este producto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deleteProduct(id),
        },
      ]
    );
  }, [deleteProduct]);

  const handleShareCode = useCallback(async () => {
    if (!group?.inviteCode) return;

    try {
      await Share.share({
        title: 'Invitacion a lista de compras',
        message: `Te invito a mi lista colaborativa en Market Catch. Usa este codigo: ${group.inviteCode}`,
      });
    } catch (error) {
      console.error('Error sharing group code:', error);
      Alert.alert('Error', 'No se pudo compartir el codigo.');
    }
  }, [group?.inviteCode]);

  const renderProductItem = useCallback(
    ({ item }: { item: (typeof currentItems)[number] }) => (
      <SwipeableProductRow
        canEdit={!item.inCart}
        onEdit={!item.inCart ? () => handleEdit(item) : undefined}
        onDelete={() => handleDelete(item.id)}
      >
        <ProductCard product={item} onToggle={toggleProduct} />
      </SwipeableProductRow>
    ),
    [handleDelete, handleEdit, toggleProduct]
  );

  const keyExtractor = useCallback((item: (typeof currentItems)[number]) => item.id, []);

  const fabAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.get() }],
  }));

  if (!groupId) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.emptyTitle}>Lista colaborativa no encontrada</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}> 
      <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
          </Pressable>
          <View>
            <Text style={styles.headerTitle}>{group?.name ?? 'Lista colaborativa'}</Text>
            <Text style={styles.headerSubtitle}>Codigo: {group?.inviteCode ?? '---'}</Text>
          </View>
        </View>
        <Pressable style={styles.shareButton} onPress={handleShareCode}>
          <Text style={styles.shareIcon}>📤</Text>
        </Pressable>
      </Animated.View>

      <View style={styles.toggleContainer}>
        <Pressable
          style={[styles.toggleTab, activeTab === 'pendientes' && styles.toggleTabActive]}
          onPress={() => setActiveTab('pendientes')}
        >
          <Text style={[styles.toggleText, activeTab === 'pendientes' && styles.toggleTextActive]}>
            Pendientes
          </Text>
          {pendientes.length > 0 && activeTab === 'pendientes' && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{pendientes.length}</Text>
            </View>
          )}
        </Pressable>
        <Pressable
          style={[styles.toggleTab, activeTab === 'canasta' && styles.toggleTabActive]}
          onPress={() => setActiveTab('canasta')}
        >
          <Text style={[styles.toggleText, activeTab === 'canasta' && styles.toggleTextActive]}>
            En mi canasta
          </Text>
          {enCanasta.length > 0 && activeTab === 'canasta' && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{enCanasta.length}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {currentItems.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{activeTab === 'pendientes' ? 'Por comprar' : 'Comprados'}</Text>
          <Text style={styles.sectionCount}>
            {currentItems.length} {currentItems.length === 1 ? 'ITEM' : 'ITEMS'}
          </Text>
        </View>
      )}

      <FlashList
        data={loading ? [] : currentItems}
        keyExtractor={keyExtractor}
        renderItem={renderProductItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          (loading || currentItems.length === 0) && styles.listContentEmpty,
        ]}
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={BrandColors.primary} />
              <Text style={styles.loadingText}>Cargando productos...</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              {activeTab === 'pendientes' ? (
                <>
                  <Text style={styles.emptyIcon}>🛒</Text>
                  <Text style={styles.emptyTitle}>No hay productos pendientes</Text>
                  <Text style={styles.emptySubtitle}>Toca el boton + para agregar productos a la lista.</Text>
                </>
              ) : (
                <>
                  <Text style={styles.emptyIcon}>✅</Text>
                  <Text style={styles.emptyTitle}>Tu canasta esta vacia</Text>
                  <Text style={styles.emptySubtitle}>Toca un producto pendiente para moverlo a tu canasta.</Text>
                </>
              )}
            </View>
          )
        }
      />

      <AnimatedPressable
        style={[styles.fab, fabAnimatedStyle]}
        onPress={() => {
          setEditingProduct(null);
          setShowAddModal(true);
        }}
        onPressIn={() => {
          fabScale.set(withSpring(0.9));
        }}
        onPressOut={() => {
          fabScale.set(withSpring(1));
        }}
      >
        <Text style={styles.fabIcon}>+</Text>
      </AnimatedPressable>

      <AddProductModal
        visible={showAddModal}
        onClose={handleCloseModal}
        onSubmit={handleAddProduct}
        initialValues={editingProduct}
        mode={editingProduct ? 'edit' : 'create'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: BrandColors.white,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BrandColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontFamily: Fonts.sans,
    fontSize: 20,
    color: BrandColors.text,
    marginTop: -2,
  },
  headerTitle: {
    fontFamily: Fonts.sans,
    fontSize: 18,
    fontWeight: '700',
    color: BrandColors.text,
  },
  headerSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: BrandColors.textSecondary,
    marginTop: 1,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BrandColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  shareIcon: {
    fontSize: 18,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.md,
    backgroundColor: BrandColors.white,
    borderRadius: BorderRadius.full,
    padding: 4,
    ...Shadows.card,
  },
  toggleTab: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  toggleTabActive: {
    backgroundColor: BrandColors.primary,
  },
  toggleText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.textSecondary,
  },
  toggleTextActive: {
    color: BrandColors.white,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Fonts.sans,
    fontSize: 18,
    fontWeight: '700',
    color: BrandColors.text,
  },
  sectionCount: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    fontWeight: '500',
    color: BrandColors.textSecondary,
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xl * 3,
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
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
  },
  loadingText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
    marginTop: Spacing.md,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.button,
  },
  fabIcon: {
    fontSize: 28,
    color: BrandColors.white,
    fontWeight: '300',
    marginTop: -2,
  },
});
