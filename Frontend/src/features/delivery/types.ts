export type DeliveryCategoryKey =
  | 'promotions'
  | 'combo'
  | 'main-menu'
  | 'fried-chicken'
  | 'beef-burger'
  | 'chicken-fish-burger'
  | 'snacks-sides'
  | 'beverages'
  | 'mccafe'
  | 'dessert'
  | 'breakfast'
  | 'rice'
  | 'spaghetti';

export type DeliveryBadge = 'promo' | 'new' | 'hot-sale' | 'best-seller' | null;

export interface DeliveryCategory {
  id: string;
  key: DeliveryCategoryKey;
  name: string;
  description: string;
  sortOrder: number;
}

export interface DeliveryMenuItem {
  id: string;
  sku: string;
  name: string;
  categoryKey: DeliveryCategoryKey;
  description: string;
  basePrice: number;
  originalPrice?: number;
  image: string;
  badge?: DeliveryBadge;
  available: boolean;
  isFeatured?: boolean;
  tags?: string[];
}

export interface DeliveryOffer {
  id: string;
  title: string;
  summary: string;
  description: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  highlight: string;
  validUntil: string;
}

export interface DeliveryMarketingPreferences {
  email: boolean;
  sms: boolean;
  loyalty: boolean;
}

export interface DeliveryCustomerAccount {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  fullName: string;
  contactNumber: string;
  defaultAddressId?: string;
  marketingPreferences: DeliveryMarketingPreferences;
}

export interface DeliveryAddress {
  id: string;
  customerId: string;
  label: string;
  city: string;
  ward: string;
  street: string;
  houseNumber: string;
  buildingName?: string;
  block?: string;
  floorLevel: string;
  roomOrCompany: string;
  deliveryInstructions?: string;
  isDefault: boolean;
  estimatedDeliveryTime: string;
}

export interface DeliveryPaymentCard {
  id: string;
  customerId: string;
  cardholderName: string;
  brand: 'Visa' | 'Mastercard';
  last4: string;
  expiryMonth: string;
  expiryYear: string;
  isDefault: boolean;
}

export interface DeliveryCoupon {
  id: string;
  code: string;
  description: string;
  discountType: 'fixed' | 'percentage';
  discountValue: number;
  minimumOrderValue: number;
  active: boolean;
}


export type DeliveryPaymentMethod = 'card' | 'cash' | 'wallet' | 'transfer';

export interface DeliveryCartItem {
  id: string;
  menuItemId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  note?: string;
}

export interface DeliveryFavorite {
  id: string;
  customerId: string;
  menuItemId: string;
  addedAt: string;
}

export type DeliveryOrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'delivering'
  | 'completed'
  | 'rejected';

export interface DeliveryOrderItem {
  id: string;
  menuItemId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  note?: string;
}

export interface DeliveryOrderTimelineEvent {
  id: string;
  status: DeliveryOrderStatus;
  time: string;
  actor: string;
  note?: string;
}

export interface DeliveryOrder {
  id: string;
  code: string;
  customerId: string;
  addressId: string;
  type: 'delivery' | 'pickup';
  status: DeliveryOrderStatus;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  tax: number;
  total: number;
  paymentMethod: DeliveryPaymentMethod;
  placedAt: string;
  estimatedDeliveryTime: string;
  items: DeliveryOrderItem[];
  deliveryInstructions?: string;
  deliveryAddress?: string;
  branchId?: string;
  timeline: DeliveryOrderTimelineEvent[];
}
