export type PaymentMethod =
  | 'cash'
  | 'card'
  | 'ewallet'
  | 'prepaid-online'
  | 'atm'
  | 'visa'
  | 'master'
  | 'momo'
  | 'viettelpay'
  | 'zalopay'
  | 'transfer';
export type OrderType = 'in-store' | 'delivery' | 'pickup';

export interface OrderItemModifier {
  groupId: string;
  optionId: string;
  label: string;
  price?: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  note?: string;
  modifiers?: OrderItemModifier[];
}

export interface PosPromotion {
  id: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minSubtotal?: number;
  requiredProductIds?: readonly string[];
  deliveryOnly?: boolean;
}

export interface CheckoutPaymentPayload {
  orderId: string;
  paymentMethod: PaymentMethod;
  receivedAmount: number;
  changeAmount: number;
  vatEnabled: boolean;
  vatAmount: number;
  finalTotal: number;
  printReceipt: boolean;
  referenceCode?: string;
  paymentNote?: string;
}

export interface StoreOrder {
  id: string;
  code: string;
  guests: number;
  type: OrderType;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerPointsSnapshot?: number;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  createdAt: string;
  status: 'open' | 'hold' | 'paid';
  paymentMethod?: PaymentMethod;
  receivedAmount?: number;
  changeAmount?: number;
  vatEnabled?: boolean;
  vatAmount?: number;
  paidAt?: string;
  printReceipt?: boolean;
  paymentReference?: string;
  paymentNote?: string;
  note?: string;
  promotionId?: string;
  promotionTitle?: string;
  promotionDiscount?: number;
  redeemedPoints?: number;
  loyaltyDiscount?: number;
}
export interface PosReceiptSnapshot {
  order: StoreOrder;
  payment: CheckoutPaymentPayload;
}