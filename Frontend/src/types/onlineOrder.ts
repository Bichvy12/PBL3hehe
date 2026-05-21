import type { OrderItem, PaymentMethod } from './order';

export type OnlineOrderStatus =
  | 'new'
  | 'waiting-confirmation'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'delivering'
  | 'waiting-pickup'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export type RejectReason =
  | 'Hết món'
  | 'Tạm ngưng phục vụ'
  | 'Ngoài khu vực giao hàng'
  | 'Quá tải / quá thời gian phục vụ'
  | 'Lý do khác';

export interface TimelineEvent {
  id: string;
  status: OnlineOrderStatus;
  time: string;
  actor: string;
  note?: string;
}

export interface OnlineOrder {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  type: 'delivery' | 'pickup';
  channel: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'unpaid' | 'paid' | 'refund-needed';
  status: OnlineOrderStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: OrderItem[];
  notes?: string;
  rejectReason?: RejectReason;
  timeline: TimelineEvent[];
  createdAt: string;
}