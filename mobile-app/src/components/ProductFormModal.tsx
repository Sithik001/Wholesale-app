import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { Product, ProductCategory, ProductInput } from '../types';
import { colors, radius, spacing } from '../theme';

const CATEGORY_VISUALS: Record<
  ProductCategory,
  Product['imagePlaceholder']
> = {
  Audio: {
    icon: 'headset-outline',
    bgColor: '#E0E7FF',
    accentColor: '#3730A3',
    label: 'AUDIO',
  },
  Power: {
    icon: 'battery-charging-outline',
    bgColor: '#DCFCE7',
    accentColor: '#15803D',
    label: 'POWER',
  },
  'Smart Home': {
    icon: 'home-outline',
    bgColor: '#DBEAFE',
    accentColor: '#1D4ED8',
    label: 'SMART',
  },
  Lighting: {
    icon: 'bulb-outline',
    bgColor: '#FFEDD5',
    accentColor: '#C2410C',
    label: 'LIGHT',
  },
  Accessories: {
    icon: 'hardware-chip-outline',
    bgColor: '#E2E8F0',
    accentColor: '#334155',
    label: 'ACC',
  },
};

interface ProductFormModalProps {
  visible: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSubmit: (
    payload: ProductInput,
    editingId?: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  visible,
  editingProduct,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Audio');
  const [retailPrice, setRetailPrice] = useState('');
  const [wholesalePrice, setWholesalePrice] = useState('');
  const [moq, setMoq] = useState('5');
  const [stockCount, setStockCount] = useState('25');
  const [warranty, setWarranty] = useState('1 Year');
  const [description, setDescription] = useState('');
  const [inStock, setInStock] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setErrors({});
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      setCategory(editingProduct.category);
      setRetailPrice(String(editingProduct.retailPrice));
      setWholesalePrice(String(editingProduct.wholesalePrice));
      setMoq(String(editingProduct.moq));
      setStockCount(String(editingProduct.stockCount));
      setWarranty(editingProduct.warranty);
      setDescription(editingProduct.description);
      setInStock(editingProduct.inStock);
    } else {
      setName('');
      setSku(`CF-NEW-${Math.floor(100 + Math.random() * 899)}`);
      setCategory('Audio');
      setRetailPrice('');
      setWholesalePrice('');
      setMoq('5');
      setStockCount('30');
      setWarranty('1 Year');
      setDescription('');
      setInStock(true);
    }
  }, [editingProduct, visible]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    const retailNum = Number(retailPrice);
    const wholesaleNum = Number(wholesalePrice);
    const moqNum = Number(moq);
    const stockNum = Number(stockCount);

    if (!name.trim() || name.trim().length < 3) {
      next.name = 'Enter a product name (min 3 characters).';
    }
    if (!sku.trim()) {
      next.sku = 'SKU is required.';
    }
    if (!Number.isFinite(retailNum) || retailNum <= 0) {
      next.retailPrice = 'Enter a valid retail price > ₹0.';
    }
    if (!Number.isFinite(wholesaleNum) || wholesaleNum <= 0) {
      next.wholesalePrice = 'Enter a valid wholesale price > ₹0.';
    } else if (Number.isFinite(retailNum) && wholesaleNum > retailNum) {
      next.wholesalePrice = 'Wholesale price cannot exceed retail price.';
    }
    if (!Number.isInteger(moqNum) || moqNum < 1) {
      next.moq = 'MOQ must be a whole number >= 1.';
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      next.stockCount = 'Stock count must be a whole number >= 0.';
    }
    if (!description.trim() || description.trim().length < 10) {
      next.description = 'Add a short description (min 10 characters).';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload: ProductInput = {
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        category,
        imagePlaceholder:
          editingProduct && editingProduct.category === category
            ? editingProduct.imagePlaceholder
            : CATEGORY_VISUALS[category],
        retailPrice: Math.round(Number(retailPrice)),
        wholesalePrice: Math.round(Number(wholesalePrice)),
        moq: Number(moq),
        stockCount: Number(stockCount),
        inStock: Number(stockCount) > 0 ? inStock : false,
        warranty: warranty.trim() || '1 Year',
        description: description.trim(),
      };
      const result = await onSubmit(payload, editingProduct?.id);
      if (result.ok) {
        onClose();
      } else if (result.error) {
        setErrors({ form: result.error });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close form"
            >
              <Ionicons name="close" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {errors.form ? (
              <View style={styles.formError}>
                <Ionicons
                  name="alert-circle"
                  size={16}
                  color={colors.danger}
                />
                <Text style={styles.formErrorText}>{errors.form}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Product Name *</Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. SoundBar Mini 40W"
              placeholderTextColor={colors.textMuted}
            />
            {errors.name ? (
              <Text style={styles.errorText}>{errors.name}</Text>
            ) : null}

            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>SKU *</Text>
                <TextInput
                  style={[styles.input, errors.sku && styles.inputError]}
                  value={sku}
                  onChangeText={setSku}
                  autoCapitalize="characters"
                  placeholder="CF-AUD-201"
                  placeholderTextColor={colors.textMuted}
                />
                {errors.sku ? (
                  <Text style={styles.errorText}>{errors.sku}</Text>
                ) : null}
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Warranty</Text>
                <TextInput
                  style={styles.input}
                  value={warranty}
                  onChangeText={setWarranty}
                  placeholder="1 Year"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </View>

            <Text style={styles.label}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {PRODUCT_CATEGORIES.map((cat) => {
                const selected = cat === category;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Retail Price (₹) *</Text>
                <TextInput
                  style={[styles.input, errors.retailPrice && styles.inputError]}
                  value={retailPrice}
                  onChangeText={setRetailPrice}
                  keyboardType="numeric"
                  placeholder="1200"
                  placeholderTextColor={colors.textMuted}
                />
                {errors.retailPrice ? (
                  <Text style={styles.errorText}>{errors.retailPrice}</Text>
                ) : null}
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Wholesale Price (₹) *</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.wholesalePrice && styles.inputError,
                  ]}
                  value={wholesalePrice}
                  onChangeText={setWholesalePrice}
                  keyboardType="numeric"
                  placeholder="850"
                  placeholderTextColor={colors.textMuted}
                />
                {errors.wholesalePrice ? (
                  <Text style={styles.errorText}>{errors.wholesalePrice}</Text>
                ) : null}
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Dealer MOQ *</Text>
                <TextInput
                  style={[styles.input, errors.moq && styles.inputError]}
                  value={moq}
                  onChangeText={setMoq}
                  keyboardType="number-pad"
                  placeholder="5"
                  placeholderTextColor={colors.textMuted}
                />
                {errors.moq ? (
                  <Text style={styles.errorText}>{errors.moq}</Text>
                ) : null}
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Stock Count *</Text>
                <TextInput
                  style={[styles.input, errors.stockCount && styles.inputError]}
                  value={stockCount}
                  onChangeText={setStockCount}
                  keyboardType="number-pad"
                  placeholder="30"
                  placeholderTextColor={colors.textMuted}
                />
                {errors.stockCount ? (
                  <Text style={styles.errorText}>{errors.stockCount}</Text>
                ) : null}
              </View>
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchLabelWrap}>
                <Text style={styles.switchTitle}>Available In Stock</Text>
                <Text style={styles.switchSub}>
                  Toggle visibility for Customer & Dealer checkout
                </Text>
              </View>
              <Switch
                value={inStock}
                onValueChange={setInStock}
                trackColor={{ false: colors.borderStrong, true: '#6EE7B7' }}
                thumbColor={inStock ? colors.success : '#F8FAFC'}
              />
            </View>

            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                errors.description && styles.inputError,
              ]}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholder="Key specifications, retail packaging details, and highlights..."
              placeholderTextColor={colors.textMuted}
            />
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              disabled={submitting}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, submitting && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={submitting}
            >
              <Text style={styles.saveText}>
                {submitting
                  ? 'Saving...'
                  : editingProduct
                    ? 'Save Changes'
                    : 'Create Product'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  formError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerLight,
    marginBottom: spacing.md,
  },
  formErrorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 6,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? 12 : 9,
    fontSize: 14,
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: '#FEF2F2',
  },
  textArea: {
    minHeight: 84,
    paddingTop: 10,
  },
  errorText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  col: {
    flex: 1,
  },
  chipRow: {
    gap: spacing.sm,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.surface,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchLabelWrap: {
    flex: 1,
    marginRight: spacing.md,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  switchSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  saveBtn: {
    flex: 1.6,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface,
  },
});
