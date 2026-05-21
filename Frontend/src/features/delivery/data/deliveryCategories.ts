import type { DeliveryCategory } from '../types';

export const deliveryCategories: DeliveryCategory[] = [
  { id: 'cat-01', key: 'promotions', name: 'Promotions', description: 'Ưu đãi giao hàng đang chạy trong ngày.', sortOrder: 1 },
  { id: 'cat-02', key: 'combo', name: 'Combo', description: 'Combo tiết kiệm cho cá nhân và nhóm.', sortOrder: 2 },
  { id: 'cat-03', key: 'main-menu', name: 'Main Menu', description: 'Các món chủ lực dễ đặt nhanh.', sortOrder: 3 },
  { id: 'cat-04', key: 'fried-chicken', name: 'Fried Chicken', description: 'Gà rán và gà sốt bán chạy.', sortOrder: 4 },
  { id: 'cat-05', key: 'beef-burger', name: 'Beef Burger', description: 'Burger bò nhiều size và nhiều combo.', sortOrder: 5 },
  { id: 'cat-06', key: 'chicken-fish-burger', name: 'Chicken & Fish Burger', description: 'Burger gà, cá dành cho khách thích vị nhẹ hơn.', sortOrder: 6 },
  { id: 'cat-07', key: 'snacks-sides', name: 'Snacks / Sides', description: 'Khoai, pie, onion rings và món phụ.', sortOrder: 7 },
  { id: 'cat-08', key: 'beverages', name: 'Beverages', description: 'Nước ngọt và thức uống lạnh.', sortOrder: 8 },
  { id: 'cat-09', key: 'mccafe', name: 'McCafé', description: 'Nhóm đồ uống cafe và latte.', sortOrder: 9 },
  { id: 'cat-10', key: 'dessert', name: 'Dessert', description: 'Kem, bánh và món ngọt sau bữa ăn.', sortOrder: 10 },
  { id: 'cat-11', key: 'breakfast', name: 'Breakfast', description: 'Món ăn sáng giao nhanh.', sortOrder: 11 },
  { id: 'cat-12', key: 'rice', name: 'Rice', description: 'Cơm phần cho khách cần bữa no.', sortOrder: 12 },
  { id: 'cat-13', key: 'spaghetti', name: 'Spaghetti', description: 'Mỳ Ý và các món pasta bán theo combo.', sortOrder: 13 },
];
