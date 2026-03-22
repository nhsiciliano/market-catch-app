import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/constants/supabase';
import { Product, ProductDraft } from '@/types/product';

/**
 * Hook for managing collaborative products scoped to a group.
 */
export function useGroupProducts(groupId: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    try {
      if (!groupId) {
        setProducts([]);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('group_id', groupId)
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
      console.error('Error fetching group products:', error);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  const addProduct = useCallback(
    async (data: ProductDraft) => {
      try {
        if (!groupId) return;

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { error } = await supabase.from('products').insert({
          user_id: user.id,
          group_id: groupId,
          name: data.name,
          quantity: data.quantity || null,
          category: data.category || null,
          note: data.note || null,
          in_cart: false,
        });

        if (error) throw error;
      } catch (error) {
        console.error('Error adding group product:', error);
        Alert.alert('Error', 'No se pudo agregar el producto a la lista colaborativa.');
      }
    },
    [groupId]
  );

  const toggleProduct = useCallback(async (id: string) => {
    if (!groupId) return;

    const product = products.find((item) => item.id === id);
    if (!product) return;

    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, inCart: !item.inCart } : item))
    );

    try {
      const { error } = await supabase
        .from('products')
        .update({ in_cart: !product.inCart })
        .eq('id', id)
        .eq('group_id', groupId);

      if (error) throw error;
    } catch (error) {
      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, inCart: product.inCart } : item))
      );
      console.error('Error toggling group product:', error);
    }
  }, [groupId, products]);

  const updateProduct = useCallback(
    async (id: string, data: ProductDraft) => {
      if (!groupId) return;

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
        const { error } = await supabase
          .from('products')
          .update({
            name: data.name,
            quantity: data.quantity || null,
            category: data.category || null,
            note: data.note || null,
          })
          .eq('id', id)
          .eq('group_id', groupId)
          .eq('in_cart', false);

        if (error) throw error;
      } catch (error) {
        setProducts(previous);
        console.error('Error updating group product:', error);
        Alert.alert('Error', 'No se pudo actualizar el producto.');
      }
    },
    [groupId, products]
  );

  const deleteProduct = useCallback(async (id: string) => {
    if (!groupId) return;

    const previous = products;

    setProducts((prev) => prev.filter((item) => item.id !== id));

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)
        .eq('group_id', groupId);

      if (error) throw error;
    } catch (error) {
      setProducts(previous);
      console.error('Error deleting group product:', error);
      Alert.alert('Error', 'No se pudo eliminar el producto.');
    }
  }, [groupId, products]);

  useEffect(() => {
    fetchProducts();

    if (!groupId) {
      return;
    }

    const channel = supabase
      .channel(`group-products:${groupId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'products',
          filter: `group_id=eq.${groupId}`,
        },
        () => {
          fetchProducts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProducts, groupId]);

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
