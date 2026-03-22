import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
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
import { supabase } from '@/constants/supabase';
import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { useProducts } from '@/hooks/use-products';
import { Product } from '@/types/product';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ListsScreen() {
  const insets = useSafeAreaInsets();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pendientes' | 'canasta'>('pendientes');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const fabScale = useSharedValue(1);

  const { products, loading, addProduct, updateProduct, toggleProduct, deleteProduct } = useProducts();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserEmail(user?.email ?? null);
    });
  }, []);

  // Filter products by tab
  const pendientes = products.filter((p) => !p.inCart);
  const enCanasta = products.filter((p) => p.inCart);
  const currentItems = activeTab === 'pendientes' ? pendientes : enCanasta;

  // Add product via hook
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

  // Delete with confirmation
  const handleDelete = useCallback((id: string) => {
    Alert.alert(
      'Eliminar producto',
      '¿Estas seguro de que quieres eliminar este producto?',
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

  // FAB animation
  const fabAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.get() }],
  }));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}> 
      {/* Header */}
      <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {userEmail ? userEmail[0].toUpperCase() : '?'}
            </Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>Market Catch</Text>
            <Text style={styles.headerSubtitle}>{userEmail ?? 'Mi lista'}</Text>
          </View>
        </View>
        <Pressable
          style={styles.shareButton}
          onPress={() => Alert.alert('Colaboracion', 'Comparte codigos desde la pestana Grupos.')}
        >
          <Text style={styles.shareIcon}>📤</Text>
        </Pressable>
      </Animated.View>

      {/* Toggle Tabs */}
      <View style={styles.toggleContainer}>
        <Pressable
          style={[styles.toggleTab, activeTab === 'pendientes' && styles.toggleTabActive]}
          onPress={() => setActiveTab('pendientes')}
        >
          <Text
            style={[styles.toggleText, activeTab === 'pendientes' && styles.toggleTextActive]}
          >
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
          <Text
            style={[styles.toggleText, activeTab === 'canasta' && styles.toggleTextActive]}
          >
            En mi canasta
          </Text>
          {enCanasta.length > 0 && activeTab === 'canasta' && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{enCanasta.length}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Section Header */}
      {currentItems.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {activeTab === 'pendientes' ? 'Por comprar' : 'Comprados'}
          </Text>
          <Text style={styles.sectionCount}>
            {currentItems.length} {currentItems.length === 1 ? 'ITEM' : 'ITEMS'}
          </Text>
        </View>
      )}

      {/* Product List */}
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
                  <Text style={styles.emptySubtitle}>
                    Toca el boton + para agregar productos a tu lista
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.emptyIcon}>✅</Text>
                  <Text style={styles.emptyTitle}>Tu canasta esta vacia</Text>
                  <Text style={styles.emptySubtitle}>
                    Toca un producto pendiente para moverlo a tu canasta
                  </Text>
                </>
              )}
            </View>
          )
        }
      />

      {/* FAB */}
      <AnimatedPressable
        style={[styles.fab, fabAnimatedStyle]}
        onPress={() => {
          setEditingProduct(null);
          setShowAddModal(true);
        }}
        onPressIn={() => { fabScale.set(withSpring(0.9)); }}
        onPressOut={() => { fabScale.set(withSpring(1)); }}
      >
        <Text style={styles.fabIcon}>+</Text>
      </AnimatedPressable>

      {/* Add Product Modal */}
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
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Fonts.sans,
    fontSize: 18,
    fontWeight: '700',
    color: BrandColors.white,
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
  },
  emptySubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: BrandColors.textSecondary,
    textAlign: 'center',
    maxWidth: 260,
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
