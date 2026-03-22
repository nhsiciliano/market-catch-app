import { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BorderRadius, BrandColors, Fonts, Shadows, Spacing } from '@/constants/theme';
import { CATEGORIES, ProductDraft } from '@/types/product';

interface AddProductModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (product: ProductDraft) => void;
  initialValues?: ProductDraft | null;
  mode?: 'create' | 'edit';
}

export function AddProductModal({
  visible,
  onClose,
  onSubmit,
  initialValues,
  mode = 'create',
}: AddProductModalProps) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const quantityRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!visible) {
      return;
    }

    setName(initialValues?.name ?? '');
    setQuantity(initialValues?.quantity ?? '');
    setSelectedCategory(initialValues?.category);
  }, [initialValues, visible]);

  const canAdd = name.trim().length > 0;

  const handleAdd = () => {
    if (!canAdd) return;

    onSubmit({
      name: name.trim(),
      quantity: quantity.trim() || undefined,
      category: selectedCategory,
    });

    // Reset form
    setName('');
    setQuantity('');
    setSelectedCategory(undefined);
  };

  const handleClose = () => {
    setName('');
    setQuantity('');
    setSelectedCategory(undefined);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={handleClose}>
          <Animated.View
            entering={FadeIn.duration(200)}
            style={styles.overlay}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <Animated.View
                entering={SlideInDown.duration(300).springify()}
                style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.md }]}
              >
                {/* Handle */}
                <View style={styles.handleBar} />

                <Text style={styles.title}>
                  {mode === 'edit' ? 'Editar producto' : 'Agregar producto'}
                </Text>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentInsetAdjustmentBehavior="always"
                  bounces={false}
                >
                  {/* Name Input */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nombre *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: Leche Deslactosada"
                      placeholderTextColor={BrandColors.textLight}
                      value={name}
                      onChangeText={setName}
                      autoFocus
                      returnKeyType="next"
                      onSubmitEditing={() => quantityRef.current?.focus()}
                    />
                  </View>

                  {/* Quantity Input */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Cantidad (opcional)</Text>
                    <TextInput
                      ref={quantityRef}
                      style={styles.input}
                      placeholder="Ej: 2 Litros, 1 Kilo, 4 Unidades"
                      placeholderTextColor={BrandColors.textLight}
                      value={quantity}
                      onChangeText={setQuantity}
                      returnKeyType="done"
                    />
                  </View>

                  {/* Category Selection */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Categoría (opcional)</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.categoriesRow}
                    >
                      {CATEGORIES.map((cat) => (
                        <Pressable
                          key={cat.label}
                          style={[
                            styles.categoryChip,
                            selectedCategory === cat.label && {
                              backgroundColor: cat.color,
                              borderColor: cat.color,
                            },
                          ]}
                          onPress={() =>
                            setSelectedCategory(
                              selectedCategory === cat.label ? undefined : cat.label
                            )
                          }
                        >
                          <Text
                            style={[
                              styles.categoryChipText,
                              selectedCategory === cat.label && styles.categoryChipTextActive,
                            ]}
                          >
                            {cat.label}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                </ScrollView>

                {/* Add Button */}
                <Pressable
                  style={[styles.addButton, !canAdd && styles.addButtonDisabled]}
                  onPress={handleAdd}
                  disabled={!canAdd}
                >
                  <Text style={styles.addButtonText}>
                    {mode === 'edit' ? 'Guardar cambios' : 'Agregar a la lista'}
                  </Text>
                </Pressable>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: BrandColors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    maxHeight: '85%',
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: BrandColors.border,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.text,
    marginBottom: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    fontWeight: '500',
    color: BrandColors.text,
    marginBottom: Spacing.sm,
  },
  input: {
    fontFamily: Fonts.sans,
    fontSize: 16,
    color: BrandColors.text,
    backgroundColor: BrandColors.background,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: BrandColors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    height: 50,
  },
  categoriesRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: BrandColors.border,
    backgroundColor: BrandColors.white,
  },
  categoryChipText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    fontWeight: '500',
    color: BrandColors.textSecondary,
  },
  categoryChipTextActive: {
    color: BrandColors.white,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: BrandColors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
    marginTop: Spacing.sm,
    ...Shadows.button,
  },
  addButtonDisabled: {
    backgroundColor: BrandColors.border,
    shadowOpacity: 0,
  },
  addButtonText: {
    fontFamily: Fonts.sans,
    fontSize: 17,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
