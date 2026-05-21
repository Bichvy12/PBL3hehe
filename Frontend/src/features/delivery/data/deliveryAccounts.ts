import type { DeliveryCustomerAccount } from '../types';

export const deliveryAccounts: DeliveryCustomerAccount[] = [
  {
    id: 'du-01',
    email: 'lan.nguyen@example.com',
    password: 'VnlFastfood1',
    firstName: 'Lan',
    lastName: 'Nguyễn',
    fullName: 'Lan Nguyễn',
    contactNumber: '0905123001',
    defaultAddressId: 'addr-01',
    marketingPreferences: { email: true, sms: false, loyalty: true },
  },
  {
    id: 'du-02',
    email: 'minh.tran@example.com',
    password: 'VnlFastfood1',
    firstName: 'Minh',
    lastName: 'Trần',
    fullName: 'Minh Trần',
    contactNumber: '0911222002',
    defaultAddressId: 'addr-03',
    marketingPreferences: { email: true, sms: true, loyalty: false },
  },
];
