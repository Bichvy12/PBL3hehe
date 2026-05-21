import type { DeliveryPaymentCard } from '../types';

export const deliveryPaymentCards: DeliveryPaymentCard[] = [
  {
    id: 'card-01',
    customerId: 'du-01',
    cardholderName: 'LAN NGUYEN',
    brand: 'Visa',
    last4: '1024',
    expiryMonth: '08',
    expiryYear: '28',
    isDefault: true,
  },
  {
    id: 'card-02',
    customerId: 'du-01',
    cardholderName: 'LAN NGUYEN',
    brand: 'Mastercard',
    last4: '8811',
    expiryMonth: '12',
    expiryYear: '27',
    isDefault: false,
  },
];
