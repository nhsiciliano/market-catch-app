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
  onDelete: (id: string) => void;
}

export function ProductCard({ product, onToggle, onDelete }: ProductCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <AnimatedPressable
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      layout={Layout.springify()}
      style={[styles.card, animatedStyle]}
      onPress={() => onToggle(product.id)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLongPress={() => onDelete(product.id)}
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
          {product.category ? (
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: getCategoryColor(product.category) + '18' },
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: getCategoryColor(product.category) },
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
