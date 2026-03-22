/**
 * Product types for Market Catch shopping list
 */

export interface Product {
  id: string;
  name: string;
  quantity?: string;     // e.g. "2 Litros", "4 Unidades", "1 Docena"
  category?: string;     // e.g. "Lácteos", "Frutas", "Limpieza"
  note?: string;         // Optional note
  inCart: boolean;       // false = Pendientes, true = En mi canasta
  createdAt: number;     // timestamp
}

export type ProductDraft = Omit<Product, 'id' | 'inCart' | 'createdAt'>;

// Predefined categories with colors
export const CATEGORIES: { label: string; color: string }[] = [
  { label: 'Lácteos', color: '#5ED5A8' },
  { label: 'Frutas', color: '#FF9F43' },
  { label: 'Verduras', color: '#34C77B' },
  { label: 'Carnes', color: '#EE5A6F' },
  { label: 'Panadería', color: '#D4A574' },
  { label: 'Bebidas', color: '#54A0FF' },
  { label: 'Limpieza', color: '#9B59B6' },
  { label: 'Otros', color: '#95A5A6' },
];

export function getCategoryColor(category?: string): string {
  return CATEGORIES.find(c => c.label === category)?.color ?? '#95A5A6';
}
