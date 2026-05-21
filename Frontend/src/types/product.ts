export type ProductCategory =
  | 'burger'
  | 'fried-chicken'
  | 'fries'
  | 'combo'
  | 'drink'
  | 'coffee'
  | 'dessert'
  | 'breakfast';

export type ProductBadge = 'bestseller' | 'new' | 'combo' | null;

export interface ProductModifierOption {
  id: string;
  label: string;
  price?: number;
}

export interface ProductModifierGroup {
  id: string;
  name: string;
  type: 'single' | 'multiple';
  options: ProductModifierOption[];
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  image: string;
  badge?: ProductBadge;
  modifiers?: ProductModifierGroup[];
}