# VNL FastFood

Hệ thống quản lý chuỗi cửa ăn nhanh: POS, quản lý chi nhánh, giám đốc vận hành và cổng đặt món delivery.

## Yêu cầu

| Công cụ | Phiên bản gợi ý |
|---------|------------------|
| .NET SDK | 10.x |
| Node.js | 20+ |
| SQL Server | Express hoặc LocalDB |

## Cấu trúc dự án

```
VNL-FastFood/
├── VNL-FastFood.Server/    # ASP.NET Core Web API
├── VNL-FastFood.AppHost/   # .NET Aspire (tùy chọn)
├── Frontend/               # React + Vite + TypeScript
└── implementation_plan.md  # Kế hoạch tích hợp FE–BE
```

## Chạy nhanh (development)

### 1. Cơ sở dữ liệu

Chỉnh connection string trong `VNL-FastFood.Server/appsettings.json` nếu cần:

```json
"DefaultConnection": "Server=localhost;Database=VNL_FastFood_DB;Trusted_Connection=True;TrustServerCertificate=True;"
```

Migration chạy tự động khi khởi động server.

### 2. Backend

```bash
cd VNL-FastFood.Server
dotnet run
```

- API: http://localhost:5384/api  
- Swagger: http://localhost:5384/swagger  

### 3. Frontend

```bash
cd Frontend
npm install
npm run dev
```

- UI: http://localhost:5173  
- Biến môi trường: `Frontend/.env.development` → `VITE_API_URL=http://localhost:5384/api`

**Quy ước gọi API:** `axiosClient` đã có `baseURL` kèm `/api`. Mọi request dùng path tương đối, ví dụ `/Dish`, `/auth/staff-login` — **không** thêm `/api` lần nữa.

### 4. Aspire (tùy chọn)

```bash
dotnet run --project VNL-FastFood.AppHost
```

Chạy backend + Vite qua orchestration.

## Tài khoản demo (sau seed)

Kiểm tra bảng `Accounts` / `Users` trong SQL sau migration. Thường dùng username/password từ seed migration `SeedInitialData`.

Ví dụ đăng nhập staff (nếu đã seed):

| Vai trò | Ghi chú |
|---------|---------|
| Thu ngân / STAFF | RoleID 2–4 trên form đăng nhập |
| Quản lý | RoleID 1 → chọn Quản lý cửa hàng |
| Giám đốc vận hành | RoleID 5 → chọn Giám đốc vận hành |

Khi API tắt, frontend vẫn có **offline mock** (xem `staffAuthStore`).

## Đường dẫn ứng dụng

| Module | URL |
|--------|-----|
| Trang chủ | `/` |
| Staff login | `/staff/login` |
| POS | `/staff/pos` |
| Quản lý cửa hàng | `/staff/manager/*` |
| Giám đốc vận hành | `/staff/operations/*` |
| Delivery khách | `/delivery` |

## POS end-to-end (Giai đoạn 2)

Luồng POS dùng `usePosApi` + `posApi.ts` (không còn mock cho ca/đơn/thanh toán):

1. Đăng nhập staff → có JWT (`vnl_staff_access_token`)
2. Mở `/staff/pos` → tải ca, menu (`/Dish`), khuyến mãi
3. **Mở ca** → `POST /Shift/open` + tạo đơn `pending` nếu chưa có
4. Thêm/sửa/xóa món → `POST/PUT/DELETE /Order/{id}/items`
5. Khách hàng / KM / đổi điểm → `/Customer`, `/Order/.../promotion`, `/redeem-points`
6. **Thanh toán** → `POST /Order/{id}/checkout` → tạo đơn mới cho lượt bán tiếp theo
7. **Đóng ca** → `/staff/shifts` hoặc API `POST /Shift/{id}/close`

## Operations Director — Giai đoạn 3

Phân hệ **Giám đốc vận hành** (`/staff/operations/*`) nạp dữ liệu từ API khi mở layout:

- `hydrateFromApi()` gọi song song: chi nhánh (`/Branch`), tổng quan (`/Dashboard/summary`, `/Dashboard/branch-performance`), master menu (`/MasterMenu`), cung ứng (`/Supply/...`), và danh sách nhân sự (`/Employee`) để lọc **quản lý cửa hàng** (theo `roleName`).
- CRUD chi nhánh, master menu, nguyên liệu, phê duyệt nhập hàng, tạo điều phối chuyển kho đều đi qua `opsDirectorApi` + map DTO Pascal/camelCase trong `operationsDirectorMappers.ts`.
- Vẫn dùng **mock cục bộ** cho: nhà cung cấp, BOM, combo UI-only, và các policy (phân quyền/chính sách) cho tới khi có API tương ứng.

**Lưu ý:** Trường **Mã chi nhánh** khi tạo mới được gửi làm `branchID` trên server (phải duy nhất). Gán quản lý theo **số điện thoại** tài khoản quản lý.

## Store Manager — Giai đoạn 4

Phân hệ **Quản lý cửa hàng** (`/staff/manager/*`) nạp dữ liệu từ API khi vào layout:

- `hydrateFromApi()` gọi song song: nhân viên (`/Employee?branchId`), đơn hàng (`/manager/orders`), kho hàng (`/manager/inventory`), yêu cầu nhập (`/manager/import-requests`), thực đơn chi nhánh (`/manager/branch-menu`), phân tích doanh thu (`/manager/analytics/*`).
- **API layer**: `storeManagerApi.ts` → gọi `ManagerController` (scoped theo branchId từ JWT) và `EmployeeController`.
- **Store pattern**: Zustand async store + DTO mappers (hỗ trợ PascalCase/camelCase), loading states per-module, fallback local khi API lỗi.

**Các trang đã nối API:**

| Trang | Route | Endpoint API |
|-------|-------|-------------|
| Dashboard | `/staff/manager` | orders, inventory, analytics |
| Nhân viên | `/staff/manager/employees` | `GET/POST/PUT/DELETE /Employee` |
| Đơn hàng | `/staff/manager/orders` | `GET/PUT /manager/orders` |
| Kho hàng | `/staff/manager/inventory` | `GET/PUT /manager/inventory`, `GET/POST /manager/import-requests` |
| Thực đơn | `/staff/manager/menu` | `GET/PUT /manager/branch-menu` |
| Phân tích | `/staff/manager/analytics` | `GET /manager/analytics/revenue`, `GET /manager/analytics/top-dishes` |
| Khách hàng | `/staff/manager/customers` | **Mock** (chưa có API) |

**Lưu ý:** Tất cả endpoint `/manager/*` lấy `branchId` từ JWT token (không cần truyền query param).

## Lộ trình phát triển

Xem `implementation_plan.md`. Thứ tự ưu tiên:

1. ~~Giai đoạn 0 — Môi trường & chuẩn hóa API paths~~  
2. ~~Giai đoạn 1 — JWT, hash mật khẩu, phân quyền API~~  
3. ~~Giai đoạn 2 — POS end-to-end với SQL~~ *(đã nối API; cần test với DB + tài khoản staff)*  
4. ~~Giai đoạn 3 — Operations Director nối API~~ *(chi nhánh, dashboard, master menu, supply; một phần mock còn lại cho supplier/BOM/combo/policy)*  
5. ~~Giai đoạn 4 — Store Manager nối API~~ *(nhân viên, đơn hàng, kho, thực đơn chi nhánh, phân tích; mock còn lại cho khách hàng/feedback)*  
6. ~~Giai đoạn 5 — Delivery, Online orders~~  
7. Giai đoạn 6 — Test & triển khai  

## Bảo mật (Giai đoạn 1)

- **JWT**: Đăng nhập staff/customer trả `accessToken`; frontend lưu và gửi `Authorization: Bearer ...`.
- **Mật khẩu**: Hash BCrypt khi đăng ký/tạo tài khoản; tự nâng cấp hash nếu DB còn mật khẩu cũ (plaintext) khi đăng nhập.
- **Phân quyền API**: `[Authorize]` theo vai trò `STAFF`, `STORE_MANAGER`, `OPERATIONS_DIRECTOR`, `CUSTOMER`.
- **CORS**: Chỉ cho phép origin trong `appsettings.json` → `Cors:AllowedOrigins` (mặc định `http://localhost:5173`).
- **OTP**: `debug_otp` chỉ trả về khi `ASPNETCORE_ENVIRONMENT=Development`.

Đổi khóa JWT production trong `appsettings.Production.json` (không commit secret thật).

## Ghi chú

- Tài khoản mới tạo qua API nhân viên sẽ có mật khẩu đã hash; mật khẩu mặc định vẫn là `yyyyMMdd` (ngày sinh) cho đến khi đổi.  

