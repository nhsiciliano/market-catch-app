import { memo, useCallback, useRef } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { BorderRadius, BrandColors, Spacing } from '@/constants/theme';

interface SwipeableProductRowProps {
  children: React.ReactNode;
  canEdit: boolean;
  onEdit?: () => void;
  onDelete: () => void;
}

function SwipeableProductRowComponent({
  children,
  canEdit,
  onEdit,
  onDelete,
}: SwipeableProductRowProps) {
  const swipeableRef = useRef<React.ElementRef<typeof Swipeable>>(null);

  const handleEdit = useCallback(() => {
    swipeableRef.current?.close();
    onEdit?.();
  }, [onEdit]);

  const handleDelete = useCallback(() => {
    swipeableRef.current?.close();
    onDelete();
  }, [onDelete]);

  const renderRightActions = useCallback(() => {
    return (
      <View style={[styles.actionsContainer, !canEdit && styles.actionsContainerSingle]}>
        {canEdit ? (
          <Pressable style={[styles.actionButton, styles.editAction]} onPress={handleEdit}>
            <View style={styles.iconShell}>
              <MaterialIcons name="edit" size={20} color={BrandColors.white} />
            </View>
          </Pressable>
        ) : null}
        <Pressable style={[styles.actionButton, styles.deleteAction]} onPress={handleDelete}>
          <View style={[styles.iconShell, styles.iconShellDanger]}>
            <MaterialIcons name="delete-outline" size={21} color={BrandColors.white} />
          </View>
        </Pressable>
      </View>
    );
  }, [canEdit, handleDelete, handleEdit]);

  return (
    <Swipeable
      ref={swipeableRef}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={renderRightActions}
    >
      {children}
    </Swipeable>
  );
}

export const SwipeableProductRow = memo(SwipeableProductRowComponent);

const styles = StyleSheet.create({
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    overflow: 'hidden',
    borderRadius: BorderRadius.lg,
  },
  actionsContainerSingle: {
    width: 76,
  },
  actionButton: {
    width: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
  },
  editAction: {
    backgroundColor: '#6D7A8A',
    marginRight: 6,
  },
  deleteAction: {
    backgroundColor: '#D95C5C',
  },
  iconShell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  iconShellDanger: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});
