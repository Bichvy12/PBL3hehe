import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axiosClient from '../../../api/axiosClient';
import { setCustomerAccessToken } from '../../../lib/authTokens';
import { deliveryApi } from '../api/deliveryApi';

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
  deliveryCategories,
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
  DeliveryCategory,
  DeliveryOrderTimelineEvent,
  DeliveryOrderStatus,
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
  appliedCoupon: {
    id: string;
    code: string;
    discountType: 'percent' | 'fixed';
    discountValue: number;
    minSubtotal: number;
  } | null;
  deliveryInstructions: string;
  signInModalOpen: boolean;
  signInError: string;
  signInRedirectPath: string | null;
  reviewReady: boolean;
  selectedBranchId: string | null;
  
  // Dynamic API state
  menuItems: DeliveryMenuItem[];
  categories: DeliveryCategory[];

  // Hydration actions
  hydratePublicMenu: () => Promise<void>;
  hydrateCustomerData: () => Promise<void>;
  
  // Actions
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
  setSelectedBranchId: (id: string | null) => void;
  addToCart: (menuItemId: string) => void;
  increaseCartItem: (menuItemId: string) => void;
  decreaseCartItem: (menuItemId: string) => void;
  removeCartItem: (menuItemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeCoupon: () => void;
  setDeliveryInstructions: (value: string) => void;
  toggleFavorite: (menuItemId: string) => void;
  addAddress: (payload: DeliveryAddressInput) => Promise<DeliveryAddress | null>;
  updateAddress: (addressId: string, payload: DeliveryAddressInput) => Promise<DeliveryAddress | null>;
  setDefaultAddress: (addressId: string) => void;
  deleteAddress: (addressId: string) => Promise<{ ok: boolean; message: string }>;
  checkout: () => Promise<DeliveryOrder | null>;
  reorder: (orderId: string) => void;
  trackOrder: (orderCode: string, phone: string) => Promise<DeliveryOrder | null>;
}

function findAccountById(customerId: string | null) {
  return deliveryAccounts.find((account) => account.id === customerId) ?? null;
}

function findMenuItem(menuItemId: string, menuItems: DeliveryMenuItem[]) {
  return menuItems.find((item) => item.id === menuItemId);
}

function formatEtaFromAddress(address?: DeliveryAddress | null) {
  if (!address) return 'Chọn địa chỉ để tính ETA';
  return `ASAP • ${address.estimatedDeliveryTime}`;
}

function calculateCartSummary(cartItems: DeliveryCartItem[], appliedCoupon: any): DeliveryCartSummary {
  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryCharge = subtotal <= 0 ? 0 : 30000;
  const tax = 0;

  let discount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minSubtotal) {
    const isFreeship = appliedCoupon.code.toUpperCase().includes('FREESHIP');
    if (isFreeship) {
      discount = Math.min(Math.max(appliedCoupon.discountValue || 0, 30000), deliveryCharge);
    } else {
      if (appliedCoupon.discountType === 'fixed') {
        discount = Math.min(appliedCoupon.discountValue, subtotal + deliveryCharge + tax);
      } else {
        discount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
      }
    }
  }

  const total = Math.max(subtotal + deliveryCharge + tax - discount, 0);
  return { subtotal, deliveryCharge, tax, discount, total };
}


function mapDbAddressToFrontend(dbAddr: any): DeliveryAddress {
  return {
    id: dbAddr.addressID?.toString() || dbAddr.id?.toString() || `addr-live-${Date.now()}`,
    customerId: dbAddr.customerID?.toString() || '',
    label: dbAddr.label || 'Địa chỉ giao hàng',
    city: dbAddr.city || 'Đà Nẵng',
    ward: dbAddr.ward || '',
    street: dbAddr.street || '',
    houseNumber: dbAddr.houseNumber || '',
    buildingName: dbAddr.buildingName || '',
    block: dbAddr.block || '',
    floorLevel: dbAddr.floorLevel || '',
    roomOrCompany: dbAddr.roomOrCompany || '',
    deliveryInstructions: dbAddr.deliveryInstructions || '',
    isDefault: dbAddr.isDefault || false,
    estimatedDeliveryTime: dbAddr.city?.toLowerCase()?.includes('đà nẵng') ? '20 - 30 phút' : '30 - 40 phút'
  };
}

function hydrateDefaultAddress(customerId: string | null) {
  const account = findAccountById(customerId);
  if (!account?.defaultAddressId) return null;
  return account.defaultAddressId;
}

function createOrderFromCart(state: Pick<DeliveryStoreState, 'cartItems' | 'selectedAddressId' | 'appliedCouponCode' | 'appliedCoupon' | 'currentCustomerId' | 'selectedPaymentMethod' | 'orders' | 'addresses' | 'deliveryInstructions'>) {
  if (!state.currentCustomerId || !state.selectedAddressId || state.cartItems.length === 0) {
    console.warn("createOrderFromCart failed due to missing state:", {
      currentCustomerId: state.currentCustomerId,
      selectedAddressId: state.selectedAddressId,
      cartItemsCount: state.cartItems.length
    });
    return null;
  }
  const selectedAddress = state.addresses.find((address) => address.id === state.selectedAddressId) ?? null;
  const summary = calculateCartSummary(state.cartItems, state.appliedCoupon);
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
    deliveryAddress: selectedAddress ? `${selectedAddress.houseNumber} ${selectedAddress.street}, ${selectedAddress.ward}, ${selectedAddress.city}` : undefined,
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
      selectedPaymentMethod: 'cash',
      deliveryTimeLabel: 'ASAP',
      appliedCouponCode: null,
      appliedCoupon: null,
      deliveryInstructions: '',
      signInModalOpen: false,
      signInError: '',
      signInRedirectPath: null,
      reviewReady: false,
      selectedBranchId: null,

      // Initial fallbacks
      menuItems: deliveryMenuItems,
      categories: deliveryCategories,

      hydratePublicMenu: async () => {
        try {
          const [catsRes, productsRes] = await Promise.all([
            deliveryApi.getMenuCategories(),
            deliveryApi.getMenuProducts(),
          ]);
          set({
            categories: catsRes.data || [],
            menuItems: productsRes.data || [],
          });
        } catch (error) {
          console.warn("⚠️ API public menu load fail, using mock fallbacks:", error);
        }
      },

      hydrateCustomerData: async () => {
        const customerId = get().currentCustomerId;
        if (!customerId) return;
        try {
          const numId = parseInt(customerId);
          if (isNaN(numId)) return;
          const [addressesRes, ordersRes] = await Promise.all([
            deliveryApi.getAddresses(numId),
            deliveryApi.getOrderHistory(numId),
          ]);

          const dbAddresses = addressesRes.data || [];
          const dbOrders = ordersRes.data || [];

          const addresses = dbAddresses.map(mapDbAddressToFrontend);

          // Map summary orders to DeliveryOrder format
          const stateMenuItems = get().menuItems || [];
          const orders: DeliveryOrder[] = dbOrders.map((o: any) => {
            const statusMap: Record<string, DeliveryOrderStatus> = {
              'placed': 'placed',
              'confirmed': 'confirmed',
              'preparing': 'preparing',
              'delivering': 'delivering',
              'completed': 'completed',
              'rejected': 'rejected',
              'Placed': 'placed',
              'Confirmed': 'confirmed',
              'Preparing': 'preparing',
              'Delivering': 'delivering',
              'Completed': 'completed',
              'Rejected': 'rejected'
            };
            const mappedStatus = statusMap[o.status] || 'placed';
            const placedAt = o.createdAt || new Date().toISOString();
            const timeline: DeliveryOrderTimelineEvent[] = [
              { id: `dot-${o.orderID}-1`, status: 'placed', time: placedAt, actor: 'Customer', note: 'Đơn hàng vừa được tạo.' }
            ];
            if (mappedStatus !== 'placed') {
              timeline.push({ id: `dot-${o.orderID}-2`, status: mappedStatus, time: new Date().toISOString(), actor: 'System', note: `Trạng thái: ${mappedStatus}` });
            }

            // Retrieve order items if returned from the updated history API
            const items = (o.items || []).map((item: any) => {
              const matchedMenuItem = stateMenuItems.find((mi) => mi.id === `dm-${item.dishID}`);
              return {
                id: item.orderItemID?.toString() || `doi-${item.dishID}-${Date.now()}`,
                menuItemId: `dm-${item.dishID}`,
                name: item.dishName || 'Món ăn',
                image: matchedMenuItem?.image || item.imagePath || '/images/placeholder.png',
                quantity: item.quantity,
                unitPrice: item.unitPrice
              };
            });

            return {
              id: o.orderID.toString(),
              code: o.orderCode || `ORD-${o.orderID}`,
              customerId: customerId,
              addressId: o.addressID?.toString() || '',
              type: 'delivery',
              status: mappedStatus,
              subtotal: o.total,
              discount: 0,
              deliveryCharge: 0,
              tax: 0,
              total: o.total,
              paymentMethod: (o.paymentMethod?.toLowerCase() === 'cash' ? 'cash' : 'card') as DeliveryPaymentMethod,
              placedAt,
              estimatedDeliveryTime: '25 - 35 phút',
              items,
              deliveryAddress: o.deliveryAddress || undefined,
              branchId: o.storeID || o.storeId || 'S001',
              timeline
            };
          });

          set({ addresses, orders });

          const defaultAddr = addresses.find(a => a.isDefault) || addresses[0] || null;
          if (defaultAddr) {
            set({
              selectedAddressId: defaultAddr.id,
              deliveryTimeLabel: formatEtaFromAddress(defaultAddr)
            });
          }
        } catch (error) {
          console.warn("⚠️ API customer data load fail, using mock fallbacks:", error);
        }
      },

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
            
            // Hydrate customer data after login
            await get().hydrateCustomerData();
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
          accounts: state.accounts.map((account) =>
            account.id === customerId
              ? {
                  ...account,
                  firstName: payload.firstName.trim(),
                  lastName: payload.lastName.trim(),
                  fullName: `${payload.firstName.trim()} ${payload.lastName.trim()}`.trim(),
                  contactNumber: payload.contactNumber.trim(),
                  marketingPreferences: {
                    email: payload.marketingEmail,
                    sms: payload.marketingSms,
                    loyalty: payload.loyalty,
                  },
                }
              : account
          ),
        }));
        return { ok: true, message: 'Cập nhật thông tin cá nhân thành công.' };
      },

      signOut: () =>
        set({
          currentCustomerId: null,
          selectedAddressId: null,
          cartItems: [],
          appliedCouponCode: null,
          appliedCoupon: null,
          selectedPaymentMethod: 'card',
          deliveryTimeLabel: 'ASAP',
          deliveryInstructions: '',
          signInModalOpen: false,
          signInError: '',
          signInRedirectPath: null,
          reviewReady: false,
          addresses: [],
          orders: [],
        }),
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
      setSelectedBranchId: (selectedBranchId) => set({ selectedBranchId }),
 
      addToCart: (menuItemId) => {
        const menuItem = findMenuItem(menuItemId, get().menuItems);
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
      clearCart: () => set({ cartItems: [], appliedCouponCode: null, appliedCoupon: null, deliveryInstructions: '', reviewReady: false }),
 
      applyCoupon: async (code) => {
        const normalized = code.trim().toUpperCase();
        if (!normalized) {
          set({ appliedCouponCode: null, appliedCoupon: null });
          return { ok: false, message: 'Mã khuyến mãi không được để trống.' };
        }
        try {
          const subtotal = get().cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
          const res = await deliveryApi.validateCoupon(normalized, subtotal);
          if (res.data && res.data.success) {
            const promo = res.data;
            set({
              appliedCouponCode: promo.code,
              appliedCoupon: {
                id: String(promo.promotionID),
                code: promo.code,
                discountType: promo.discountType,
                discountValue: promo.discountValue,
                minSubtotal: promo.minSubtotal ?? 0
              }
            });
            return { ok: true, message: promo.message };
          }
          set({ appliedCouponCode: null, appliedCoupon: null });
          return { ok: false, message: res.data?.message || 'Không áp dụng được mã.' };
        } catch (error: any) {
          console.error(error);
          set({ appliedCouponCode: null, appliedCoupon: null });
          return { ok: false, message: error.response?.data?.message || 'Mã khuyến mãi không hợp lệ hoặc đã hết hạn.' };
        }
      },
      removeCoupon: () => set({ appliedCouponCode: null, appliedCoupon: null }),
      setDeliveryInstructions: (deliveryInstructions) => set({ deliveryInstructions, reviewReady: false }),

      toggleFavorite: (menuItemId) => {
        const customerId = get().currentCustomerId; if (!customerId) return;
        set((state) => {
          const existed = state.favorites.find((item) => item.customerId === customerId && item.menuItemId === menuItemId);
          if (existed) return { favorites: state.favorites.filter((item) => item.id !== existed.id) };
          return { favorites: [...state.favorites, { id: `fav-live-${Date.now()}`, customerId, menuItemId, addedAt: new Date().toISOString() }] };
        });
      },

      addAddress: async (payload) => {
        const customerId = get().currentCustomerId; if (!customerId) return null;
        const isFirstAddress = !get().addresses.some((address) => address.customerId === customerId);
        
        try {
          const res = await deliveryApi.addAddress({
            customerID: parseInt(customerId),
            label: payload.label,
            city: payload.city,
            ward: payload.ward,
            street: payload.street,
            houseNumber: payload.houseNumber,
            buildingName: payload.buildingName || '',
            floorLevel: payload.floorLevel || '',
            roomOrCompany: payload.roomOrCompany || '',
            deliveryInstructions: payload.deliveryInstructions || '',
            isDefault: isFirstAddress
          });
          
          if (res.data.ok && res.data.data) {
            const addedAddr = mapDbAddressToFrontend(res.data.data);
            set((state) => ({
              addresses: state.addresses.map((address) => isFirstAddress && address.customerId === customerId ? { ...address, isDefault: false } : address).concat(addedAddr),
              selectedAddressId: isFirstAddress ? addedAddr.id : state.selectedAddressId,
              deliveryTimeLabel: isFirstAddress ? formatEtaFromAddress(addedAddr) : state.deliveryTimeLabel,
              reviewReady: false,
              accounts: state.accounts.map((account) => account.id === customerId && isFirstAddress ? { ...account, defaultAddressId: addedAddr.id } : account)
            }));
            return addedAddr;
          }
        } catch (error) {
          console.warn("⚠️ API addAddress fail, running fallback:", error);
        }
        
        // Local Fallback
        const newAddress: DeliveryAddress = {
          id: `addr-live-${Date.now()}`, customerId, label: payload.label, city: payload.city, ward: payload.ward, street: payload.street, houseNumber: payload.houseNumber, buildingName: payload.buildingName, floorLevel: payload.floorLevel, roomOrCompany: payload.roomOrCompany, deliveryInstructions: payload.deliveryInstructions, isDefault: isFirstAddress, estimatedDeliveryTime: payload.city.toLowerCase().includes('đà nẵng') ? '20 - 30 phút' : '30 - 40 phút',
        };
        set((state) => ({ addresses: state.addresses.map((address) => isFirstAddress && address.customerId === customerId ? { ...address, isDefault: false } : address).concat(newAddress), selectedAddressId: isFirstAddress ? newAddress.id : state.selectedAddressId, deliveryTimeLabel: isFirstAddress ? formatEtaFromAddress(newAddress) : state.deliveryTimeLabel, reviewReady: false, accounts: state.accounts.map((account) => account.id === customerId && isFirstAddress ? { ...account, defaultAddressId: newAddress.id } : account) }));
        return newAddress;
      },

      updateAddress: async (addressId, payload) => {
        const customerId = get().currentCustomerId; if (!customerId) return null;
        try {
          const dbId = parseInt(addressId);
          if (!isNaN(dbId)) {
            const res = await deliveryApi.updateAddress(dbId, {
              customerID: parseInt(customerId),
              label: payload.label,
              city: payload.city,
              ward: payload.ward,
              street: payload.street,
              houseNumber: payload.houseNumber,
              buildingName: payload.buildingName || '',
              floorLevel: payload.floorLevel || '',
              roomOrCompany: payload.roomOrCompany || '',
              deliveryInstructions: payload.deliveryInstructions || '',
              isDefault: false
            });
            if (res.data.ok && res.data.data) {
              const updatedAddr = mapDbAddressToFrontend(res.data.data);
              set((state) => ({
                addresses: state.addresses.map((address) => (address.id === addressId ? updatedAddr : address)),
                deliveryTimeLabel: state.selectedAddressId === addressId ? formatEtaFromAddress(updatedAddr) : state.deliveryTimeLabel,
                reviewReady: false
              }));
              return updatedAddr;
            }
          }
        } catch (error) {
          console.warn("⚠️ API updateAddress fail, running fallback:", error);
        }

        // Local Fallback
        const targetAddress = get().addresses.find((address) => address.id === addressId); if (!targetAddress) return null;
        const updatedAddress: DeliveryAddress = { ...targetAddress, label: payload.label, city: payload.city, ward: payload.ward, street: payload.street, houseNumber: payload.houseNumber, buildingName: payload.buildingName, floorLevel: payload.floorLevel, roomOrCompany: payload.roomOrCompany, deliveryInstructions: payload.deliveryInstructions, estimatedDeliveryTime: payload.city.toLowerCase().includes('đà nẵng') ? '20 - 30 phút' : '30 - 40 phút' };
        set((state) => ({ addresses: state.addresses.map((address) => (address.id === addressId ? updatedAddress : address)), deliveryTimeLabel: state.selectedAddressId === addressId ? formatEtaFromAddress(updatedAddress) : state.deliveryTimeLabel, reviewReady: false }));
        return updatedAddress;
      },

      setDefaultAddress: (addressId) => {
        const currentCustomerId = get().currentCustomerId; if (!currentCustomerId) return;
        const nextDefault = get().addresses.find((address) => address.id === addressId); if (!nextDefault) return;
        set((state) => ({ addresses: state.addresses.map((address) => ({ ...address, isDefault: address.customerId === currentCustomerId ? address.id === addressId : address.isDefault })), accounts: state.accounts.map((account) => account.id === currentCustomerId ? { ...account, defaultAddressId: addressId } : account), selectedAddressId: addressId, deliveryTimeLabel: formatEtaFromAddress(nextDefault), reviewReady: false }));
      },

      deleteAddress: async (addressId) => {
        const customerId = get().currentCustomerId; if (!customerId) return { ok: false, message: 'Cần đăng nhập.' };
        try {
          const dbId = parseInt(addressId);
          if (!isNaN(dbId)) {
            const res = await deliveryApi.deleteAddress(dbId);
            if (res.data.ok) {
              const nextAddresses = get().addresses.filter((address) => address.id !== addressId);
              const nextDefault = nextAddresses.find((address) => address.customerId === customerId && address.isDefault) ?? nextAddresses.find((address) => address.customerId === customerId) ?? null;
              set((state) => ({
                addresses: nextAddresses.map((address) => ({ ...address, isDefault: address.customerId === customerId ? address.id === nextDefault?.id : address.isDefault })),
                accounts: state.accounts.map((account) => account.id === customerId ? { ...account, defaultAddressId: nextDefault?.id } : account),
                selectedAddressId: state.selectedAddressId === addressId ? nextDefault?.id ?? null : state.selectedAddressId,
                deliveryTimeLabel: state.selectedAddressId === addressId ? formatEtaFromAddress(nextDefault) : state.deliveryTimeLabel,
                reviewReady: false
              }));
              return { ok: true, message: 'Đã xóa địa chỉ thành công.' };
            }
          }
        } catch (error: any) {
          console.warn("⚠️ API deleteAddress fail, running fallback:", error);
          if (error.response?.data?.message) {
            return { ok: false, message: error.response.data.message };
          }
        }

        // Local Fallback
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
          const currentUser = get().accounts.find(a => a.id === get().currentCustomerId);
          const currentAddress = get().addresses.find(a => a.id === get().selectedAddressId);
          const addressStr = currentAddress 
            ? `${currentAddress.houseNumber} ${currentAddress.street}, ${currentAddress.ward}, ${currentAddress.city}`
            : '';
          const summary = calculateCartSummary(get().cartItems, get().appliedCoupon);
          
          const payload = {
            customerPhone: currentUser?.contactNumber || '',
            customerName: currentUser?.fullName || '',
            note: get().deliveryInstructions || '',
            shippingFee: summary.deliveryCharge,
            paymentMethod: get().selectedPaymentMethod,
            storeID: get().selectedBranchId,
            deliveryAddress: addressStr,
            promotionCode: get().appliedCouponCode || undefined,
            items: get().cartItems.map((item) => ({
              dishID: parseInt(item.menuItemId.replace('dm-', '')) || 0,
              quantity: item.quantity
            }))
          };
          
          const res = await deliveryApi.createOrder(payload);
          if (res.data.ok && res.data.order) {
            const dbOrder = res.data.order;
            const placedAt = dbOrder.createdAt || new Date().toISOString();
            const timeline: DeliveryOrderTimelineEvent[] = [
              { id: `dot-${dbOrder.orderID}-1`, status: 'placed', time: placedAt, actor: 'Customer', note: 'Đơn hàng vừa được tạo.' }
            ];
            
            const realOrder: DeliveryOrder = {
              id: dbOrder.orderID.toString(),
              code: dbOrder.orderCode || `ORD-${dbOrder.orderID}`,
              customerId: get().currentCustomerId || '',
              addressId: get().selectedAddressId || '',
              type: 'delivery',
              status: 'placed',
              subtotal: dbOrder.subtotal || summary.subtotal,
              discount: summary.discount,
              deliveryCharge: summary.deliveryCharge,
              tax: summary.tax,
              total: dbOrder.total || summary.total,
              paymentMethod: get().selectedPaymentMethod,
              placedAt,
              estimatedDeliveryTime: '25 - 35 phút',
              items: get().cartItems.map((item) => ({
                id: `doi-${item.menuItemId}-${Date.now()}`,
                menuItemId: item.menuItemId,
                name: item.name,
                image: item.image,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                note: item.note,
              })),
              deliveryInstructions: get().deliveryInstructions || undefined,
              deliveryAddress: dbOrder.deliveryAddress || addressStr || undefined,
              branchId: dbOrder.storeID || dbOrder.storeId || get().selectedBranchId || 'S001',
              timeline
            };
            
            if (get().selectedPaymentMethod !== 'transfer') {
              set((state) => ({ 
                orders: [realOrder, ...state.orders], 
                cartItems: [], 
                appliedCouponCode: null, 
                appliedCoupon: null, 
                deliveryInstructions: '', 
                reviewReady: false 
              }));
            } else {
              set((state) => ({ 
                orders: [realOrder, ...state.orders]
              }));
            }
            return realOrder;
          }
        } catch (error) { 
          console.warn("⚠️ API Order fail, running fallback:", error); 
        }
        
        // Local Fallback
        if (get().selectedPaymentMethod !== 'transfer') {
          set((state) => ({ orders: [nextOrder, ...state.orders], cartItems: [], appliedCouponCode: null, deliveryInstructions: '', reviewReady: false }));
        } else {
          set((state) => ({ orders: [nextOrder, ...state.orders] }));
        }
        return nextOrder;
      },

      reorder: (orderId) => {
        const targetOrder = get().orders.find((order) => order.id === orderId); if (!targetOrder) return;
        set({ cartItems: targetOrder.items.map((item) => ({ id: `cart-${item.menuItemId}`, menuItemId: item.menuItemId, name: item.name, image: item.image, quantity: item.quantity, unitPrice: item.unitPrice, note: item.note })), selectedAddressId: targetOrder.addressId, deliveryTimeLabel: formatEtaFromAddress(get().addresses.find((address) => address.id === targetOrder.addressId)), appliedCouponCode: null, deliveryInstructions: targetOrder.deliveryInstructions ?? '', reviewReady: false });
      },

      trackOrder: async (orderCode, phone) => {
        try {
          const res = await deliveryApi.trackOrder(orderCode, phone);
          if (res.data) {
            const dbOrder = res.data;
            const statusMap: Record<string, DeliveryOrderStatus> = {
              'placed': 'placed',
              'confirmed': 'confirmed',
              'preparing': 'preparing',
              'delivering': 'delivering',
              'completed': 'completed',
              'rejected': 'rejected',
              'Placed': 'placed',
              'Confirmed': 'confirmed',
              'Preparing': 'preparing',
              'Delivering': 'delivering',
              'Completed': 'completed',
              'Rejected': 'rejected'
            };
            const mappedStatus = statusMap[dbOrder.status] || 'placed';
            const placedAt = dbOrder.createdAt || new Date().toISOString();
            
            const timeline: DeliveryOrderTimelineEvent[] = [
              { id: `dot-${dbOrder.orderID}-1`, status: 'placed', time: placedAt, actor: 'Customer', note: 'Đơn hàng vừa được tạo.' }
            ];
            if (mappedStatus !== 'placed') {
              timeline.push({ id: `dot-${dbOrder.orderID}-2`, status: mappedStatus, time: new Date().toISOString(), actor: 'System', note: `Trạng thái đơn hàng: ${mappedStatus}` });
            }

            const stateMenuItems = get().menuItems || [];
            const items = (dbOrder.items || []).map((item: any) => {
              const matchedMenuItem = stateMenuItems.find((mi) => mi.id === `dm-${item.dishID}`);
              return {
                id: item.orderItemID?.toString() || `doi-${item.dishID}-${Date.now()}`,
                menuItemId: `dm-${item.dishID}`,
                name: item.dishName || 'Món ăn',
                image: matchedMenuItem?.image || item.imagePath || '/images/placeholder.png',
                quantity: item.quantity,
                unitPrice: item.unitPrice
              };
            });

            const realOrder: DeliveryOrder = {
              id: dbOrder.orderID.toString(),
              code: dbOrder.orderCode || orderCode,
              customerId: dbOrder.customerPhone || '',
              addressId: dbOrder.addressID?.toString() || '',
              type: 'delivery',
              status: mappedStatus,
              subtotal: dbOrder.subtotal,
              discount: dbOrder.promotionDiscount || 0,
              deliveryCharge: dbOrder.shippingFee || 0,
              tax: dbOrder.vatAmount || 0,
              total: dbOrder.total,
              paymentMethod: (dbOrder.paymentMethod?.toLowerCase() === 'cash' ? 'cash' : 'card') as DeliveryPaymentMethod,
              placedAt,
              estimatedDeliveryTime: '25 - 35 phút',
              items,
              deliveryInstructions: dbOrder.note || undefined,
              deliveryAddress: dbOrder.deliveryAddress || undefined,
              timeline
            };
            
            set((state) => {
              const filtered = state.orders.filter(o => o.code !== realOrder.code && o.id !== realOrder.id);
              return { orders: [realOrder, ...filtered] };
            });
            
            return realOrder;
          }
        } catch (error) {
          console.warn("⚠️ API trackOrder fail:", error);
        }
        return null;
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
        appliedCoupon: state.appliedCoupon,
        deliveryInstructions: state.deliveryInstructions,
        selectedCategory: state.selectedCategory,
        reviewReady: state.reviewReady,
      }),
    },
  ),
);

// Selecctor Helpers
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
export function getDeliveryFavoriteMenuItems(state: DeliveryStoreState) { if (cachedFavoriteMenuItemsInput?.currentCustomerId === state.currentCustomerId && cachedFavoriteMenuItemsInput.favorites === state.favorites && cachedFavoriteMenuItemsInput.menuItems === state.menuItems) { return cachedFavoriteMenuItemsResult; } const favoriteIds = getDeliveryFavoriteIds(state); cachedFavoriteMenuItemsInput = { currentCustomerId: state.currentCustomerId, favorites: state.favorites, menuItems: state.menuItems }; cachedFavoriteMenuItemsResult = state.menuItems.filter((item) => favoriteIds.has(item.id)); return cachedFavoriteMenuItemsResult; }
export function getDeliveryCartSummary(state: DeliveryStoreState) { if (cachedCartSummaryInput?.cartItems === state.cartItems && cachedCartSummaryInput.appliedCoupon === state.appliedCoupon && cachedCartSummaryResult) { return cachedCartSummaryResult; } cachedCartSummaryInput = { cartItems: state.cartItems, appliedCoupon: state.appliedCoupon }; cachedCartSummaryResult = calculateCartSummary(state.cartItems, state.appliedCoupon); return cachedCartSummaryResult; }
export function getDeliveryCurrentOrders(state: DeliveryStoreState) { if (!state.currentCustomerId) return cachedCurrentOrdersResult.length === 0 ? cachedCurrentOrdersResult : emptyArray; if (cachedCurrentOrdersInput?.currentCustomerId === state.currentCustomerId && cachedCurrentOrdersInput.orders === state.orders) { return cachedCurrentOrdersResult; } cachedCurrentOrdersInput = { currentCustomerId: state.currentCustomerId, orders: state.orders }; cachedCurrentOrdersResult = state.orders.filter((order) => order.customerId === state.currentCustomerId); return cachedCurrentOrdersResult; }
export function getDeliveryLatestOrder(state: DeliveryStoreState) { const orders = getDeliveryCurrentOrders(state); return orders[0] ?? null; }
export function getDeliveryUserCards(state: DeliveryStoreState) { if (!state.currentCustomerId) return cachedUserCardsResult.length === 0 ? cachedUserCardsResult : emptyArray; if (cachedUserCardsInput?.currentCustomerId === state.currentCustomerId && cachedUserCardsInput.savedCards === state.savedCards) { return cachedUserCardsResult; } cachedUserCardsInput = { currentCustomerId: state.currentCustomerId, savedCards: state.savedCards }; cachedUserCardsResult = state.savedCards.filter((card) => card.customerId === state.currentCustomerId); return cachedUserCardsResult; }
export function getDeliveryOrderByCode(state: DeliveryStoreState, orderCode: string | undefined) { if (!orderCode) return null; return state.orders.find((order) => order.code.toLowerCase() === orderCode.toLowerCase()) ?? null; }
export function getDeliveryOrderAddress(state: DeliveryStoreState, orderCode: string | undefined) { const order = getDeliveryOrderByCode(state, orderCode); if (!order) return null; return state.addresses.find((address) => address.id === order.addressId) ?? null; }
export function getDeliveryMenuItemById(menuItemId: string) { return useDeliveryStore.getState().menuItems.find((item) => item.id === menuItemId) ?? null; }
export function getAvailableCoupons() { return deliveryCoupons.filter((coupon) => coupon.active); }
function normalizePhone(value: string) { return value.replace(/\D/g, ''); }
export function getDeliveryPublicOrderLookup(state: DeliveryStoreState, orderCode: string | undefined, contactNumber: string) { if (!orderCode) return null; const order = getDeliveryOrderByCode(state, orderCode); if (!order) return null; const owner = state.accounts.find((account) => account.id === order.customerId); if (owner) { return normalizePhone(owner.contactNumber) === normalizePhone(contactNumber) ? order : null; } return normalizePhone(order.customerId) === normalizePhone(contactNumber) ? order : null; }
