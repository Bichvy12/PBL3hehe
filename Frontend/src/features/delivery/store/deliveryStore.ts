import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axiosClient from '../../../api/axiosClient';
import { setCustomerAccessToken } from '../../../lib/authTokens';

// ============================================================================
// PART 1: DELIVERY STORE (WEBSITE KHÁCH HÀNG ĐẶT ONLINE)
// ============================================================================
import {
  deliveryAccounts,
  deliveryAddresses,
  deliveryCoupons,
  deliveryFavorites,
  deliveryMenuItems,
  deliveryOrders,
  deliveryPaymentCards,
} from '../data';
import type {
  DeliveryAddress,
  DeliveryCartItem,
  DeliveryCustomerAccount,
  DeliveryMenuItem,
  DeliveryOrder,
  DeliveryPaymentCard,
  DeliveryCategoryKey,
  DeliveryPaymentMethod,
  DeliveryFavorite,
} from '../types';

export interface DeliveryRegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  contactNumber: string;
  marketingEmail: boolean;
  marketingSms: boolean;
  loyalty: boolean;
}

export interface DeliveryAddressInput {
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
}

export interface DeliveryProfileInput {
  firstName: string;
  lastName: string;
  contactNumber: string;
  marketingEmail: boolean;
  marketingSms: boolean;
  loyalty: boolean;
}

export interface DeliveryCartSummary {
  subtotal: number;
  deliveryCharge: number;
  tax: number;
  discount: number;
  total: number;
}

export interface DeliveryStoreState {
  accounts: DeliveryCustomerAccount[];
  addresses: DeliveryAddress[];
  favorites: DeliveryFavorite[];
  orders: DeliveryOrder[];
  savedCards: DeliveryPaymentCard[];
  cartItems: DeliveryCartItem[];
  selectedCategory: DeliveryCategoryKey | 'all';
  currentCustomerId: string | null;
  selectedAddressId: string | null;
  selectedPaymentMethod: DeliveryPaymentMethod;
  deliveryTimeLabel: string;
  appliedCouponCode: string | null;
  deliveryInstructions: string;
  signInModalOpen: boolean;
  signInError: string;
  signInRedirectPath: string | null;
  reviewReady: boolean;
  signIn: (emailOrPhone: string, password: string) => Promise<boolean>;
  registerAccount: (payload: DeliveryRegisterInput) => Promise<{ ok: boolean; message: string; accountId?: string }>;
  resetPasswordWithEmail: (email: string, newPassword: string) => { ok: boolean; message: string };
  updateProfile: (payload: DeliveryProfileInput) => { ok: boolean; message: string };
  signOut: () => void;
  openSignInModal: (redirectPath?: string | null) => void;
  closeSignInModal: () => void;
  clearSignInError: () => void;
  markOrderReviewed: () => void;
  resetReviewReady: () => void;
  consumeSignInRedirectPath: () => string | null;
  setSelectedCategory: (category: DeliveryCategoryKey | 'all') => void;
  setSelectedAddress: (addressId: string) => void;
  setSelectedPaymentMethod: (method: DeliveryPaymentMethod) => void;
  setDeliveryTimeLabel: (value: string) => void;
  addToCart: (menuItemId: string) => void;
  increaseCartItem: (menuItemId: string) => void;
  decreaseCartItem: (menuItemId: string) => void;
  removeCartItem: (menuItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  setDeliveryInstructions: (value: string) => void;
  toggleFavorite: (menuItemId: string) => void;
  addAddress: (payload: DeliveryAddressInput) => DeliveryAddress | null;
  updateAddress: (addressId: string, payload: DeliveryAddressInput) => DeliveryAddress | null;
  setDefaultAddress: (addressId: string) => void;
  deleteAddress: (addressId: string) => { ok: boolean; message: string };
  checkout: () => Promise<DeliveryOrder | null>;
  reorder: (orderId: string) => void;
}

function findAccountById(customerId: string | null) {
  return deliveryAccounts.find((account) => account.id === customerId) ?? null;
}

function findMenuItem(menuItemId: string) {
  return deliveryMenuItems.find((item) => item.id === menuItemId);
}

function formatEtaFromAddress(address?: DeliveryAddress | null) {
  if (!address) return 'Chọn địa chỉ để tính ETA';
  return `ASAP • ${address.estimatedDeliveryTime}`;
}

function calculateCartSummary(cartItems: DeliveryCartItem[], appliedCouponCode: string | null): DeliveryCartSummary {
  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryCharge = subtotal <= 0 ? 0 : subtotal >= 99000 ? 15000 : 25000;
  const tax = subtotal <= 0 ? 0 : Math.round(subtotal * 0.05);

  let discount = 0;
  if (appliedCouponCode) {
    const coupon = deliveryCoupons.find((item) => item.code === appliedCouponCode && item.active);
    if (coupon && subtotal >= coupon.minimumOrderValue) {
      if (coupon.discountType === 'fixed') {
        discount = Math.min(coupon.discountValue, subtotal + deliveryCharge + tax);
      } else {
        discount = Math.round((subtotal * coupon.discountValue) / 100);
      }
    }
  }

  const total = Math.max(subtotal + deliveryCharge + tax - discount, 0);
  return { subtotal, deliveryCharge, tax, discount, total };
}

function hydrateDefaultAddress(customerId: string | null) {
  const account = findAccountById(customerId);
  if (!account?.defaultAddressId) return null;
  return account.defaultAddressId;
}

function createOrderFromCart(state: Pick<DeliveryStoreState, 'cartItems' | 'selectedAddressId' | 'appliedCouponCode' | 'currentCustomerId' | 'selectedPaymentMethod' | 'orders' | 'addresses' | 'deliveryInstructions'>) {
  if (!state.currentCustomerId || !state.selectedAddressId || state.cartItems.length === 0) return null;
  const selectedAddress = state.addresses.find((address) => address.id === state.selectedAddressId) ?? null;
  const summary = calculateCartSummary(state.cartItems, state.appliedCouponCode);
  const nextNumber = 1000 + state.orders.length + 1;
  const placedAt = new Date().toISOString();
  const orderId = `do-live-${Date.now()}`;

  return {
    id: orderId,
    code: `ORD-${nextNumber}`,
    customerId: state.currentCustomerId,
    addressId: state.selectedAddressId,
    type: 'delivery',
    status: 'placed',
    subtotal: summary.subtotal,
    discount: summary.discount,
    deliveryCharge: summary.deliveryCharge,
    tax: summary.tax,
    total: summary.total,
    paymentMethod: state.selectedPaymentMethod,
    placedAt,
    estimatedDeliveryTime: selectedAddress?.estimatedDeliveryTime ?? '25 - 35 phút',
    items: state.cartItems.map((item) => ({
      id: `doi-${item.menuItemId}-${Date.now()}`,
      menuItemId: item.menuItemId,
      name: item.name,
      image: item.image,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      note: item.note,
    })),
    deliveryInstructions: state.deliveryInstructions || undefined,
    timeline: [
      { id: `dot-${Date.now()}-1`, status: 'placed', time: placedAt, actor: 'Customer', note: 'Đơn hàng vừa được tạo.' },
    ],
  } satisfies DeliveryOrder;
}

export const useDeliveryStore = create<DeliveryStoreState>()(
  persist(
    (set, get) => ({
      accounts: deliveryAccounts,
      addresses: deliveryAddresses,
      favorites: deliveryFavorites,
      orders: deliveryOrders,
      savedCards: deliveryPaymentCards,
      cartItems: [],
      selectedCategory: 'promotions',
      currentCustomerId: null,
      selectedAddressId: null,
      selectedPaymentMethod: 'card',
      deliveryTimeLabel: 'ASAP',
      appliedCouponCode: null,
      deliveryInstructions: '',
      signInModalOpen: false,
      signInError: '',
      signInRedirectPath: null,
      reviewReady: false,

      signIn: async (emailOrPhone, password) => {
        const normalizedLogin = emailOrPhone.trim().toLowerCase();
        try {
          const response = await axiosClient.post('/auth/customer-login', { emailOrPhone: normalizedLogin, password });
          if (response.data.ok) {
            if (response.data.accessToken) {
              setCustomerAccessToken(response.data.accessToken);
            }
            const dbAcc = response.data.account;
            const realCustomer: DeliveryCustomerAccount = {
              id: dbAcc.customerID?.toString() || dbAcc.id?.toString() || `cust-${Date.now()}`,
              email: dbAcc.email || normalizedLogin,
              password: '',
              firstName: dbAcc.fullName?.split(' ').pop() || 'Khách',
              lastName: dbAcc.fullName?.split(' ')[0] || 'Hàng',
              fullName: dbAcc.fullName || 'Khách Hàng',
              contactNumber: dbAcc.phone || dbAcc.contactNumber || '',
              marketingPreferences: { email: true, sms: true, loyalty: true }
            };
            set({ currentCustomerId: realCustomer.id, signInModalOpen: false, signInError: '', reviewReady: false });
            set((state) => ({ accounts: state.accounts.some(a => a.id === realCustomer.id) ? state.accounts : [realCustomer, ...state.accounts] }));
            return true;
          }
          set({ signInError: 'Email hoặc mật khẩu chưa đúng.' });
          return false;
        } catch (error) {
          const normalizedDigits = emailOrPhone.replace(/\D/g, '');
          const account = get().accounts.find((item) => {
            return (item.email.toLowerCase() === normalizedLogin || (item.contactNumber.replace(/\D/g, '') === normalizedDigits && normalizedDigits.length > 0)) && item.password === password;
          });
          if (!account) { set({ signInError: 'Email hoặc mật khẩu chưa đúng.' }); return false; }
          const selectedAddressId = account.defaultAddressId ?? hydrateDefaultAddress(account.id);
          const selectedAddress = get().addresses.find((address) => address.id === selectedAddressId) ?? null;
          set({ currentCustomerId: account.id, selectedAddressId, deliveryTimeLabel: formatEtaFromAddress(selectedAddress), deliveryInstructions: '', signInModalOpen: false, signInError: '', reviewReady: false });
          return true;
        }
      },

      registerAccount: async (payload) => {
        try {
          const res = await axiosClient.post('/auth/customer-register', {
            fullName: `${payload.firstName} ${payload.lastName}`.trim(),
            phone: payload.contactNumber.trim(),
            email: payload.email.trim(),
            password: payload.password
          });
          
          if (res.data.ok) {
            if (res.data.accessToken) {
              setCustomerAccessToken(res.data.accessToken);
            }
            const newAccountId = res.data.accountId.toString();
            const nextAccount: DeliveryCustomerAccount = {
              id: newAccountId, email: payload.email.trim(), password: '',
              firstName: payload.firstName.trim(), lastName: payload.lastName.trim(),
              fullName: `${payload.firstName.trim()} ${payload.lastName.trim()}`.trim(), contactNumber: payload.contactNumber.trim(),
              marketingPreferences: { email: payload.marketingEmail, sms: payload.marketingSms, loyalty: payload.loyalty },
            };
            set((state) => ({ accounts: [nextAccount, ...state.accounts], currentCustomerId: nextAccount.id, selectedAddressId: null, deliveryTimeLabel: 'Chọn địa chỉ để tính ETA', signInModalOpen: false, signInError: '', signInRedirectPath: null, reviewReady: false, deliveryInstructions: '' }));
            return { ok: true, message: 'Tạo tài khoản thành công.', accountId: nextAccount.id };
          }
          return { ok: false, message: res.data.message || 'Lỗi tạo tài khoản.' };
        } catch (error: any) {
          return { ok: false, message: error.response?.data?.message || 'Lỗi mạng hoặc tài khoản đã tồn tại.' };
        }
      },

      resetPasswordWithEmail: (email, newPassword) => {
        const normalizedEmail = email.trim().toLowerCase();
        const target = get().accounts.find((account) => account.email.toLowerCase() === normalizedEmail);
        if (!target) return { ok: false, message: 'Không tìm thấy tài khoản với email này.' };
        set((state) => ({ accounts: state.accounts.map((account) => account.id === target.id ? { ...account, password: newPassword } : account) }));
        return { ok: true, message: 'Đã thiết lập lại mật khẩu mới.' };
      },

      updateProfile: (payload) => {
        const customerId = get().currentCustomerId;
        if (!customerId) return { ok: false, message: 'Cần đăng nhập trước.' };
        set((state) => ({
          accounts: state.accounts.map((account) => account.id === customerId ? {
            ...account, firstName: payload.firstName.trim(), lastName: payload.lastName.trim(),
            fullName: `${payload.firstName.trim()} ${payload.lastName.trim()}`.trim(), contactNumber: payload.contactNumber.trim(),
            marketingPreferences: { email: payload.marketingEmail, sms: payload.marketingSms, loyalty: payload.loyalty }
          } : account)
        }));
        return { ok: true, message: 'Đã cập nhật thông tin tài khoản.' };
      },

      signOut: () => set({ currentCustomerId: null, selectedAddressId: null, cartItems: [], appliedCouponCode: null, selectedPaymentMethod: 'card', deliveryTimeLabel: 'ASAP', deliveryInstructions: '', signInModalOpen: false, signInError: '', signInRedirectPath: null, reviewReady: false }),
      openSignInModal: (redirectPath = null) => set({ signInModalOpen: true, signInError: '', signInRedirectPath: redirectPath }),
      closeSignInModal: () => set({ signInModalOpen: false, signInError: '', signInRedirectPath: null }),
      clearSignInError: () => set({ signInError: '' }),
      markOrderReviewed: () => set({ reviewReady: true }),
      resetReviewReady: () => set({ reviewReady: false }),
      consumeSignInRedirectPath: () => { const value = get().signInRedirectPath; set({ signInRedirectPath: null }); return value; },
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      setSelectedAddress: (addressId) => { const selectedAddress = get().addresses.find((address) => address.id === addressId) ?? null; set({ selectedAddressId: addressId, deliveryTimeLabel: formatEtaFromAddress(selectedAddress) }); },
      setSelectedPaymentMethod: (selectedPaymentMethod) => set({ selectedPaymentMethod }),
      setDeliveryTimeLabel: (deliveryTimeLabel) => set({ deliveryTimeLabel }),

      addToCart: (menuItemId) => {
        const menuItem = findMenuItem(menuItemId);
        if (!menuItem || !menuItem.available) return;
        set((state) => {
          const existing = state.cartItems.find((item) => item.menuItemId === menuItemId);
          if (existing) {
            return { cartItems: state.cartItems.map((item) => item.menuItemId === menuItemId ? { ...item, quantity: item.quantity + 1 } : item), reviewReady: false };
          }
          return { reviewReady: false, cartItems: [...state.cartItems, { id: `cart-${menuItemId}`, menuItemId, name: menuItem.name, image: menuItem.image, quantity: 1, unitPrice: menuItem.basePrice }] };
        });
      },

      increaseCartItem: (menuItemId) => set((state) => ({ reviewReady: false, cartItems: state.cartItems.map((item) => item.menuItemId === menuItemId ? { ...item, quantity: item.quantity + 1 } : item) })),
      decreaseCartItem: (menuItemId) => set((state) => ({ reviewReady: false, cartItems: state.cartItems.map((item) => item.menuItemId === menuItemId ? { ...item, quantity: item.quantity - 1 } : item).filter((item) => item.quantity > 0) })),
      removeCartItem: (menuItemId) => set((state) => ({ reviewReady: false, cartItems: state.cartItems.filter((item) => item.menuItemId !== menuItemId) })),
      clearCart: () => set({ cartItems: [], appliedCouponCode: null, deliveryInstructions: '', reviewReady: false }),

      applyCoupon: (code) => {
        const normalized = code.trim().toUpperCase();
        const coupon = deliveryCoupons.find((item) => item.code === normalized && item.active);
        if (!coupon) { set({ appliedCouponCode: null }); return { ok: false, message: 'Mã coupon không hợp lệ.' }; }
        const summary = calculateCartSummary(get().cartItems, null);
        if (summary.subtotal < coupon.minimumOrderValue) return { ok: false, message: `Đơn hàng phải từ ${coupon.minimumOrderValue.toLocaleString('vi-VN')}đ để dùng mã.` };
        set({ appliedCouponCode: coupon.code }); return { ok: true, message: `Đã áp dụng mã ${coupon.code}.` };
      },
      removeCoupon: () => set({ appliedCouponCode: null }),
      setDeliveryInstructions: (deliveryInstructions) => set({ deliveryInstructions, reviewReady: false }),

      toggleFavorite: (menuItemId) => {
        const customerId = get().currentCustomerId; if (!customerId) return;
        set((state) => {
          const existed = state.favorites.find((item) => item.customerId === customerId && item.menuItemId === menuItemId);
          if (existed) return { favorites: state.favorites.filter((item) => item.id !== existed.id) };
          return { favorites: [...state.favorites, { id: `fav-live-${Date.now()}`, customerId, menuItemId, addedAt: new Date().toISOString() }] };
        });
      },

      addAddress: (payload) => {
        const customerId = get().currentCustomerId; if (!customerId) return null;
        const isFirstAddress = !get().addresses.some((address) => address.customerId === customerId);
        const newAddress: DeliveryAddress = {
          id: `addr-live-${Date.now()}`, customerId, label: payload.label, city: payload.city, ward: payload.ward, street: payload.street, houseNumber: payload.houseNumber, buildingName: payload.buildingName, block: payload.block, floorLevel: payload.floorLevel, roomOrCompany: payload.roomOrCompany, deliveryInstructions: payload.deliveryInstructions, isDefault: isFirstAddress, estimatedDeliveryTime: payload.city.toLowerCase().includes('đà nẵng') ? '20 - 30 phút' : '30 - 40 phút',
        };
        set((state) => ({ addresses: state.addresses.map((address) => isFirstAddress && address.customerId === customerId ? { ...address, isDefault: false } : address).concat(newAddress), selectedAddressId: isFirstAddress ? newAddress.id : state.selectedAddressId, deliveryTimeLabel: isFirstAddress ? formatEtaFromAddress(newAddress) : state.deliveryTimeLabel, reviewReady: false, accounts: state.accounts.map((account) => account.id === customerId && isFirstAddress ? { ...account, defaultAddressId: newAddress.id } : account) }));
        return newAddress;
      },

      updateAddress: (addressId, payload) => {
        const targetAddress = get().addresses.find((address) => address.id === addressId); if (!targetAddress) return null;
        const updatedAddress: DeliveryAddress = { ...targetAddress, label: payload.label, city: payload.city, ward: payload.ward, street: payload.street, houseNumber: payload.houseNumber, buildingName: payload.buildingName, block: payload.block, floorLevel: payload.floorLevel, roomOrCompany: payload.roomOrCompany, deliveryInstructions: payload.deliveryInstructions, estimatedDeliveryTime: payload.city.toLowerCase().includes('đà nẵng') ? '20 - 30 phút' : '30 - 40 phút' };
        set((state) => ({ addresses: state.addresses.map((address) => (address.id === addressId ? updatedAddress : address)), deliveryTimeLabel: state.selectedAddressId === addressId ? formatEtaFromAddress(updatedAddress) : state.deliveryTimeLabel, reviewReady: false }));
        return updatedAddress;
      },

      setDefaultAddress: (addressId) => {
        const currentCustomerId = get().currentCustomerId; if (!currentCustomerId) return;
        const nextDefault = get().addresses.find((address) => address.id === addressId); if (!nextDefault) return;
        set((state) => ({ addresses: state.addresses.map((address) => ({ ...address, isDefault: address.customerId === currentCustomerId ? address.id === addressId : address.isDefault })), accounts: state.accounts.map((account) => account.id === currentCustomerId ? { ...account, defaultAddressId: addressId } : account), selectedAddressId: addressId, deliveryTimeLabel: formatEtaFromAddress(nextDefault), reviewReady: false }));
      },

      deleteAddress: (addressId) => {
        const customerId = get().currentCustomerId; if (!customerId) return { ok: false, message: 'Cần đăng nhập.' };
        const target = get().addresses.find((address) => address.id === addressId && address.customerId === customerId); if (!target) return { ok: false, message: 'Không tìm thấy địa chỉ.' };
        if (get().orders.some((order) => order.customerId === customerId && order.addressId === addressId && ['placed', 'confirmed', 'preparing', 'delivering'].includes(order.status))) return { ok: false, message: 'Địa chỉ đang có đơn active.' };
        const nextAddresses = get().addresses.filter((address) => address.id !== addressId);
        const nextDefault = nextAddresses.find((address) => address.customerId === customerId && address.isDefault) ?? nextAddresses.find((address) => address.customerId === customerId) ?? null;
        set((state) => ({ addresses: nextAddresses.map((address) => ({ ...address, isDefault: address.customerId === customerId ? address.id === nextDefault?.id : address.isDefault })), accounts: state.accounts.map((account) => account.id === customerId ? { ...account, defaultAddressId: nextDefault?.id } : account), selectedAddressId: state.selectedAddressId === addressId ? nextDefault?.id ?? null : state.selectedAddressId, deliveryTimeLabel: state.selectedAddressId === addressId ? formatEtaFromAddress(nextDefault) : state.deliveryTimeLabel, reviewReady: false }));
        return { ok: true, message: 'Đã xóa địa chỉ.' };
      },

      checkout: async () => {
        const nextOrder = createOrderFromCart(get());
        if (!nextOrder) return null;
        try {
          const summary = calculateCartSummary(get().cartItems, get().appliedCouponCode);
          await axiosClient.post('/order/create', {
            customerID: parseInt(get().currentCustomerId || '0') || null,
            addressID: parseInt(get().selectedAddressId || '0') || null,
            orderType: 'delivery', total: summary.total,
            paymentMethod: get().selectedPaymentMethod, note: get().deliveryInstructions,
            items: get().cartItems.map((item) => ({ dishID: parseInt(item.menuItemId) || 1, quantity: item.quantity, unitPrice: item.unitPrice }))
          });
        } catch (error) { console.warn("⚠️ API Order fail, running fallback."); }
        set((state) => ({ orders: [nextOrder, ...state.orders], cartItems: [], appliedCouponCode: null, deliveryInstructions: '', reviewReady: false }));
        return nextOrder;
      },

      reorder: (orderId) => {
        const targetOrder = get().orders.find((order) => order.id === orderId); if (!targetOrder) return;
        set({ cartItems: targetOrder.items.map((item) => ({ id: `cart-${item.menuItemId}`, menuItemId: item.menuItemId, name: item.name, image: item.image, quantity: item.quantity, unitPrice: item.unitPrice, note: item.note })), selectedAddressId: targetOrder.addressId, deliveryTimeLabel: formatEtaFromAddress(get().addresses.find((address) => address.id === targetOrder.addressId)), appliedCouponCode: null, deliveryInstructions: targetOrder.deliveryInstructions ?? '', reviewReady: false });
      },
    }),
    {
      name: 'vnl-fastfood-delivery-store',
      partialize: (state) => ({
        accounts: state.accounts.map(({ password: _pw, ...account }) => account),
        addresses: state.addresses,
        favorites: state.favorites,
        orders: state.orders,
        savedCards: state.savedCards,
        cartItems: state.cartItems,
        currentCustomerId: state.currentCustomerId,
        selectedAddressId: state.selectedAddressId,
        selectedPaymentMethod: state.selectedPaymentMethod,
        deliveryTimeLabel: state.deliveryTimeLabel,
        appliedCouponCode: state.appliedCouponCode,
        deliveryInstructions: state.deliveryInstructions,
        selectedCategory: state.selectedCategory,
        reviewReady: state.reviewReady,
      }),
    },
  ),
);

// ... (Giữ nguyên toàn bộ các hàm selector public ở cuối file: getDeliveryCurrentUser, getDeliveryUserAddresses, vv.)
// Các biến cache cho các hàm selector ở dưới
let cachedUserAddressesResult: any[] = [];
let cachedUserAddressesInput: any = null;
const emptyArray: any[] = [];
let cachedFavoriteIdsInput: any = null;
let cachedFavoriteIdsResult = new Set<string>();
const emptyFavoriteIdSet = new Set<string>();
let cachedFavoriteMenuItemsInput: any = null;
let cachedFavoriteMenuItemsResult: any[] = [];
let cachedCartSummaryInput: any = null;
let cachedCartSummaryResult: any = null;
let cachedCurrentOrdersInput: any = null;
let cachedCurrentOrdersResult: any[] = [];
let cachedUserCardsInput: any = null;
let cachedUserCardsResult: any[] = [];

export function getDeliveryCurrentUser(state: DeliveryStoreState) { return state.accounts.find((account) => account.id === state.currentCustomerId) ?? null; }
export function getDeliveryUserAddresses(state: DeliveryStoreState) { if (!state.currentCustomerId) return cachedUserAddressesResult.length === 0 ? cachedUserAddressesResult : emptyArray; if (cachedUserAddressesInput?.currentCustomerId === state.currentCustomerId && cachedUserAddressesInput.addresses === state.addresses) { return cachedUserAddressesResult; } cachedUserAddressesInput = { currentCustomerId: state.currentCustomerId, addresses: state.addresses }; cachedUserAddressesResult = state.addresses.filter((address) => address.customerId === state.currentCustomerId); return cachedUserAddressesResult; }
export function getDeliverySelectedAddress(state: DeliveryStoreState) { if (!state.selectedAddressId) return null; return state.addresses.find((address) => address.id === state.selectedAddressId) ?? null; }
export function getDeliveryFavoriteIds(state: DeliveryStoreState) { if (!state.currentCustomerId) return emptyFavoriteIdSet; if (cachedFavoriteIdsInput?.currentCustomerId === state.currentCustomerId && cachedFavoriteIdsInput.favorites === state.favorites) { return cachedFavoriteIdsResult; } cachedFavoriteIdsInput = { currentCustomerId: state.currentCustomerId, favorites: state.favorites }; cachedFavoriteIdsResult = new Set(state.favorites.filter((favorite) => favorite.customerId === state.currentCustomerId).map((favorite) => favorite.menuItemId)); return cachedFavoriteIdsResult; }
export function getDeliveryFavoriteMenuItems(state: DeliveryStoreState) { if (cachedFavoriteMenuItemsInput?.currentCustomerId === state.currentCustomerId && cachedFavoriteMenuItemsInput.favorites === state.favorites) { return cachedFavoriteMenuItemsResult; } const favoriteIds = getDeliveryFavoriteIds(state); cachedFavoriteMenuItemsInput = { currentCustomerId: state.currentCustomerId, favorites: state.favorites }; cachedFavoriteMenuItemsResult = deliveryMenuItems.filter((item) => favoriteIds.has(item.id)); return cachedFavoriteMenuItemsResult; }
export function getDeliveryCartSummary(state: DeliveryStoreState) { if (cachedCartSummaryInput?.cartItems === state.cartItems && cachedCartSummaryInput.appliedCouponCode === state.appliedCouponCode && cachedCartSummaryResult) { return cachedCartSummaryResult; } cachedCartSummaryInput = { cartItems: state.cartItems, appliedCouponCode: state.appliedCouponCode }; cachedCartSummaryResult = calculateCartSummary(state.cartItems, state.appliedCouponCode); return cachedCartSummaryResult; }
export function getDeliveryCurrentOrders(state: DeliveryStoreState) { if (!state.currentCustomerId) return cachedCurrentOrdersResult.length === 0 ? cachedCurrentOrdersResult : emptyArray; if (cachedCurrentOrdersInput?.currentCustomerId === state.currentCustomerId && cachedCurrentOrdersInput.orders === state.orders) { return cachedCurrentOrdersResult; } cachedCurrentOrdersInput = { currentCustomerId: state.currentCustomerId, orders: state.orders }; cachedCurrentOrdersResult = state.orders.filter((order) => order.customerId === state.currentCustomerId); return cachedCurrentOrdersResult; }
export function getDeliveryLatestOrder(state: DeliveryStoreState) { const orders = getDeliveryCurrentOrders(state); return orders[0] ?? null; }
export function getDeliveryUserCards(state: DeliveryStoreState) { if (!state.currentCustomerId) return cachedUserCardsResult.length === 0 ? cachedUserCardsResult : emptyArray; if (cachedUserCardsInput?.currentCustomerId === state.currentCustomerId && cachedUserCardsInput.savedCards === state.savedCards) { return cachedUserCardsResult; } cachedUserCardsInput = { currentCustomerId: state.currentCustomerId, savedCards: state.savedCards }; cachedUserCardsResult = state.savedCards.filter((card) => card.customerId === state.currentCustomerId); return cachedUserCardsResult; }
export function getDeliveryOrderByCode(state: DeliveryStoreState, orderCode: string | undefined) { if (!orderCode) return null; return state.orders.find((order) => order.code.toLowerCase() === orderCode.toLowerCase()) ?? null; }
export function getDeliveryOrderAddress(state: DeliveryStoreState, orderCode: string | undefined) { const order = getDeliveryOrderByCode(state, orderCode); if (!order) return null; return state.addresses.find((address) => address.id === order.addressId) ?? null; }
export function getDeliveryMenuItemById(menuItemId: string) { return deliveryMenuItems.find((item) => item.id === menuItemId) ?? null; }
export function getAvailableCoupons() { return deliveryCoupons.filter((coupon) => coupon.active); }
function normalizePhone(value: string) { return value.replace(/\D/g, ''); }
export function getDeliveryPublicOrderLookup(state: DeliveryStoreState, orderCode: string | undefined, contactNumber: string) { if (!orderCode) return null; const order = getDeliveryOrderByCode(state, orderCode); if (!order) return null; const owner = state.accounts.find((account) => account.id === order.customerId); if (!owner) return null; return normalizePhone(owner.contactNumber) === normalizePhone(contactNumber) ? order : null; }

