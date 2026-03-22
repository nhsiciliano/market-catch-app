import { memo, useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeIn,
    FadeOut,
    Layout,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { getCategoryColor, Product } from '@/types/product';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ProductCardProps {
  product: Product;
  onToggle: (id: string) => void;
}

function ProductCardComponent({ product, onToggle }: ProductCardProps) {
  const scale = useSharedValue(1);
  const categoryColor = useMemo(
    () => (product.category ? getCategoryColor(product.category) : null),
    [product.category]
  );
  const categoryBadgeStyle = useMemo(
    () => (categoryColor ? { backgroundColor: `${categoryColor}18` } : null),
    [categoryColor]
  );
  const categoryTextStyle = useMemo(
    () => (categoryColor ? { color: categoryColor } : null),
    [categoryColor]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withSpring(0.97));
  };

  const handlePressOut = () => {
    scale.set(withSpring(1));
  };

  const handleToggle = useCallback(() => {
    onToggle(product.id);
  }, [onToggle, product.id]);

  return (
    <AnimatedPressable
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      layout={Layout.springify()}
      style={[styles.card, animatedStyle]}
      onPress={handleToggle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {/* Checkbox */}
      <View
        style={[
          styles.checkbox,
          product.inCart && styles.checkboxChecked,
        ]}
      >
        {product.inCart && <Text style={styles.checkmark}>✓</Text>}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text
          style={[styles.name, product.inCart && styles.nameChecked]}
          numberOfLines={1}
        >
          {product.name}
        </Text>
        <View style={styles.detailsRow}>
          {product.quantity ? (
            <Text style={styles.quantity}>{product.quantity}</Text>
          ) : null}
          {product.quantity && product.category ? (
            <Text style={styles.dot}>·</Text>
          ) : null}
          {categoryColor ? (
            <View
              style={[
                styles.categoryBadge,
                categoryBadgeStyle,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  categoryTextStyle,
                ]}
              >
                {product.category}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </AnimatedPressable>
  );
}

export const ProductCard = memo(ProductCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.white,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: BrandColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  checkboxChecked: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  checkmark: {
    color: BrandColors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    fontWeight: '500',
    color: BrandColors.text,
    marginBottom: 3,
  },
  nameChecked: {
    textDecorationLine: 'line-through',
    color: BrandColors.textLight,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quantity: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    color: BrandColors.textSecondary,
  },
  dot: {
    fontSize: 13,
    color: BrandColors.textLight,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  categoryText: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    fontWeight: '600',
  },
});
