# VNL FastFood React Starter

## Cách chạy

```bash
npm install
npm run dev
```

## Route hiện có

- `/` trang chủ chọn 2 hệ
- `/staff/login` login nhân viên
- `/staff/dashboard` điều hướng hệ thống cửa hàng
- `/staff/pos` POS mẫu
- `/staff/orders-online` đơn online mẫu
- `/delivery` landing delivery
- `/delivery/menu` menu đặt hàng
- `/delivery/checkout` checkout mẫu

## Cấu trúc thư mục

```text
src/
  app/
  assets/styles/
  components/
    common/
    layout/
  data/
  features/
    auth/
    store-system/
    delivery/
  lib/
  router/
  types/
```

## Ghi chú

- Tao đã đổi từ spec Next.js sang React + Vite + TypeScript vì yêu cầu hiện tại của mi là ReactJS.
- Đây là nền khởi động để mi tiếp tục tách component, thêm modal, toast, mock data lớn hơn, auth giả lập, và state chi tiết hơn.
