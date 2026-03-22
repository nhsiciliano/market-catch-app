import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/constants/supabase';
import { Product, ProductDraft } from '@/types/product';

/**
 * Hook for managing personal products with Supabase persistence and real-time sync.
 */
export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setProducts([]);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('user_id', user.id)
        .is('group_id', null)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setProducts(
        (data ?? []).map((row) => ({
          id: row.id,
          name: row.name,
          quantity: row.quantity ?? undefined,
          category: row.category ?? undefined,
          note: row.note ?? undefined,
          inCart: row.in_cart,
          createdAt: new Date(row.created_at).getTime(),
        }))
      );
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const addProduct = useCallback(
    async (data: ProductDraft) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { error } = await supabase.from('products').insert({
          user_id: user.id,
          group_id: null,
          name: data.name,
          quantity: data.quantity || null,
          category: data.category || null,
          note: data.note || null,
          in_cart: false,
        });

        if (error) throw error;
      } catch (error) {
        console.error('Error adding product:', error);
        Alert.alert('Error', 'No se pudo agregar el producto.');
      }
    },
    []
  );

  const toggleProduct = useCallback(async (id: string) => {
    const product = products.find((item) => item.id === id);
    if (!product) return;

    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, inCart: !item.inCart } : item))
    );

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      const { error } = await supabase
        .from('products')
        .update({ in_cart: !product.inCart })
        .eq('id', id)
        .eq('user_id', user.id)
        .is('group_id', null);

      if (error) throw error;
    } catch (error) {
      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, inCart: product.inCart } : item))
      );
      console.error('Error toggling product:', error);
    }
  }, [products]);

  const updateProduct = useCallback(
    async (id: string, data: ProductDraft) => {
      const previous = products;

      setProducts((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                name: data.name,
                quantity: data.quantity,
                category: data.category,
                note: data.note,
              }
            : item
        )
      );

      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not found');

        const { error } = await supabase
          .from('products')
          .update({
            name: data.name,
            quantity: data.quantity || null,
            category: data.category || null,
            note: data.note || null,
          })
          .eq('id', id)
          .eq('user_id', user.id)
          .is('group_id', null)
          .eq('in_cart', false);

        if (error) throw error;
      } catch (error) {
        setProducts(previous);
        console.error('Error updating product:', error);
        Alert.alert('Error', 'No se pudo actualizar el producto.');
      }
    },
    [products]
  );

  const deleteProduct = useCallback(async (id: string) => {
    const previous = products;

    setProducts((prev) => prev.filter((item) => item.id !== id));

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .is('group_id', null);

      if (error) throw error;
    } catch (error) {
      setProducts(previous);
      console.error('Error deleting product:', error);
      Alert.alert('Error', 'No se pudo eliminar el producto.');
    }
  }, [products]);

  useEffect(() => {
    fetchProducts();

    const channel = supabase
      .channel('products-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          fetchProducts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProducts]);

  return {
    products,
    loading,
    addProduct,
    updateProduct,
    toggleProduct,
    deleteProduct,
    refresh: fetchProducts,
  };
}
