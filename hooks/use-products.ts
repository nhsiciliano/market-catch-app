import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/constants/supabase';
import { Product } from '@/types/product';

/**
 * Hook for managing products with Supabase persistence and real-time sync.
 */
export function useProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch all products for the current user
    const fetchProducts = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('user_id', user.id)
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

    // Add a new product
    const addProduct = useCallback(
        async (data: Omit<Product, 'id' | 'inCart' | 'createdAt'>) => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const { error } = await supabase.from('products').insert({
                    user_id: user.id,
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

    // Toggle product between pendientes / canasta
    const toggleProduct = useCallback(async (id: string) => {
        const product = products.find((p) => p.id === id);
        if (!product) return;

        // Optimistic update
        setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, inCart: !p.inCart } : p))
        );

        try {
            const { error } = await supabase
                .from('products')
                .update({ in_cart: !product.inCart })
                .eq('id', id);

            if (error) throw error;
        } catch (error) {
            // Revert on error
            setProducts((prev) =>
                prev.map((p) => (p.id === id ? { ...p, inCart: product.inCart } : p))
            );
            console.error('Error toggling product:', error);
        }
    }, [products]);

    // Delete product
    const deleteProduct = useCallback(async (id: string) => {
        const previous = products;

        // Optimistic update
        setProducts((prev) => prev.filter((p) => p.id !== id));

        try {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);

            if (error) throw error;
        } catch (error) {
            // Revert on error
            setProducts(previous);
            console.error('Error deleting product:', error);
            Alert.alert('Error', 'No se pudo eliminar el producto.');
        }
    }, [products]);

    // Real-time subscription
    useEffect(() => {
        fetchProducts();

        const channel = supabase
            .channel('products-changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'products' },
                () => {
                    // Re-fetch on any change to keep state in sync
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
        toggleProduct,
        deleteProduct,
        refresh: fetchProducts,
    };
}
