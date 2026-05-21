import type { DeliveryCoupon } from '../types';

export const deliveryCoupons: DeliveryCoupon[] = [
  {
    id: 'coupon-01',
    code: 'WELCOME25',
    description: 'Giảm 25.000đ cho đơn đầu tiên từ 120.000đ.',
    discountType: 'fixed',
    discountValue: 25000,
    minimumOrderValue: 120000,
    active: true,
  },
  {
    id: 'coupon-02',
    code: 'FREESHIPDN',
    description: 'Miễn phí ship tối đa 20.000đ cho khu vực được hỗ trợ.',
    discountType: 'fixed',
    discountValue: 20000,
    minimumOrderValue: 99000,
    active: true,
  },
];
