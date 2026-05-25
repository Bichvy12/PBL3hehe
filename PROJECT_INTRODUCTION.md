# Giới Thiệu Dự Án VNL FastFood
## Hệ Thống Quản Lý Chuỗi Cửa Hàng Thức Ăn Nhanh & Đặt Món Trực Tuyến

Chào mừng bạn đến với tài liệu giới thiệu chi tiết về dự án **VNL FastFood**. Đây là một hệ thống quản lý tích hợp toàn diện được thiết kế chuyên biệt cho chuỗi cửa hàng thức ăn nhanh hiện đại. Hệ thống giải quyết trọn vẹn các bài toán vận hành từ khâu phục vụ trực tiếp tại quầy, quản trị kho và cung ứng, cho đến cổng đặt hàng trực tuyến dành cho người tiêu dùng cuối.

---

## 1. Tổng Quan Dự Án

Hệ thống **VNL FastFood** là sự kết hợp đồng bộ giữa giải pháp quản trị doanh nghiệp chuỗi (ERP thu nhỏ) và hệ thống bán lẻ đa kênh (Omnichannel POS & Delivery). Với cấu trúc phân quyền chặt chẽ, dự án cung cấp các công cụ chuyên dụng cho từng nhóm đối tượng tham gia vào chuỗi vận hành thức ăn nhanh.

### Mục Tiêu Dự Án
*   **Tối ưu hóa quy trình bán hàng tại quầy (POS):** Giúp nhân viên thu ngân thao tác nhanh, chính xác, xử lý khuyến mãi và thanh toán chỉ trong vài giây.
*   **Đồng bộ hóa chuỗi cung ứng:** Quản lý kho hàng tại từng chi nhánh, hỗ trợ cơ chế tạo yêu cầu nhập kho và luân chuyển nguyên liệu giữa các kho để giảm thiểu hao hụt.
*   **Quản trị tập trung toàn chuỗi:** Hỗ trợ Giám đốc vận hành quản lý menu tổng (Master Menu), giám sát hoạt động của các chi nhánh, và cấu hình chính sách giá linh hoạt.
*   **Tiếp cận khách hàng số:** Cung cấp cổng đặt món trực tuyến (Delivery Portal) tiện lợi kèm tích điểm thành viên thân thiết.

---

## 2. Kiến Trúc & Công Nghệ Cốt Lõi

Dự án được xây dựng trên mô hình Client-Server hiện đại, tách biệt hoàn toàn giữa tầng xử lý nghiệp vụ Backend và tầng hiển thị Frontend.

```mermaid
graph TD
    subgraph Client_Applications ["Ứng dụng Frontend (React + Vite)"]
        POS["Cổng POS Nhân viên (/staff/pos)"]
        SM["Cổng Quản lý Cửa hàng (/staff/manager)"]
        OD["Cổng Giám đốc Vận hành (/staff/operations)"]
        DEL["Cổng Delivery Khách hàng (/delivery)"]
    end

    subgraph API_Gateway_Orchestrator ["Điều phối & Cổng kết nối"]
        Aspire["Aspire AppHost (.NET Aspire Orchestrator)"]
    end

    subgraph Backend_Services ["Dịch vụ Backend (ASP.NET Core API)"]
        AuthSvc["Authentication & Authorization Service"]
        OrderSvc["Order & Checkout Service"]
        InvSvc["Inventory & Supply Service"]
        DbCont["ApplicationDbContext (EF Core)"]
    end

    subgraph Database_Layer ["Tầng Lưu Trữ Dữ Liệu"]
        SQL["SQL Server Database (VNL_FastFood_DB)"]
    end

    %% Connections
    POS -->|HTTP / REST API| OrderSvc
    SM -->|HTTP / REST API| InvSvc
    OD -->|HTTP / REST API| AuthSvc
    DEL -->|HTTP / REST API| OrderSvc

    AuthSvc --> DbCont
    OrderSvc --> DbCont
    InvSvc --> DbCont

    DbCont -->|Đọc / Ghi SQL| SQL
    Aspire -->|Quản lý chu kỳ chạy| Backend_Services
    Aspire -->|Quản lý chu kỳ chạy| Client_Applications
```

### Công Nghệ Sử Dụng
*   **Backend (ASP.NET Core Web API):** Sử dụng phiên bản **.NET 10.x** mới nhất, đem lại hiệu năng xử lý cao. Sử dụng **Entity Framework Core** để tương tác với cơ sở dữ liệu **SQL Server**. Tích hợp sẵn cơ chế Auto-Migration khi khởi tạo server giúp giảm thiểu rủi ro thiết lập môi trường.
*   **Frontend (React + Vite + TypeScript):** Đảm bảo tốc độ tải trang cực nhanh và kiểm soát kiểu dữ liệu chặt chẽ ở thời điểm biên dịch.
*   **Quản Lý Trạng Thái (Zustand):** Sử dụng các Async Store của Zustand giúp quản lý trạng thái tải dữ liệu không đồng bộ một cách mượt mà, hạn chế việc re-render không cần thiết.
*   **Đồng Bộ Định Dạng (PascalCase <=> camelCase):** Sử dụng tầng Mapper thông minh để chuyển đổi các thuộc tính DTO từ chuẩn PascalCase của C# sang camelCase của JavaScript một cách tự động.
*   **Orchestration (.NET Aspire):** Dự án đi kèm dự án [VNL-FastFood.AppHost](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.AppHost) giúp gom nhóm và khởi động toàn bộ hệ thống (Frontend + Backend + Services phụ trợ) chỉ với một dòng lệnh duy nhất.

---

## 3. Các Vai Trò & Phân Hệ Chức Năng Chính

Hệ thống được chia làm 4 phân hệ tương ứng với 4 nhóm người dùng, phân quyền qua JWT Token bảo mật:

### 3.1. Phân Hệ Điểm Bán Hàng (POS - Point of Sale)
*   **Đối tượng:** Thu ngân / Nhân viên phục vụ tại quầy.
*   **Đường dẫn:** `/staff/pos`
*   **Chức năng chính:**
    *   **Quản lý ca làm việc:** Nhân viên phải mở ca làm việc mới có thể bán hàng, hệ thống ghi nhận số dư ban đầu, doanh thu trong ca và số dư thực tế khi đóng ca để đối soát.
    *   **Giỏ hàng POS:** Chọn món nhanh từ danh mục trực quan, thêm/sửa/xóa số lượng món ăn và ghi chú yêu cầu đặc biệt của khách hàng (ví dụ: ít đá, không hành).
    *   **Áp dụng Khuyến mãi:** Tự động hoặc thủ công áp dụng các chương trình giảm giá, mã giảm giá đang kích hoạt.
    *   **Tích điểm Khách hàng:** Tra cứu khách hàng theo số điện thoại để tích điểm thành viên hoặc dùng điểm đổi quà/giảm giá hóa đơn.
    *   **Thanh toán hóa đơn (Checkout):** Hỗ trợ nhiều phương thức thanh toán và hoàn tất đơn hàng nhanh để sẵn sàng cho lượt phục vụ tiếp theo.

### 3.2. Phân Hệ Quản Lý Cửa Hàng (Store Manager)
*   **Đối tượng:** Quản lý chi nhánh cửa hàng.
*   **Đường dẫn:** `/staff/manager/*`
*   **Chức năng chính:**
    *   **Quản trị nhân sự chi nhánh:** CRUD thông tin nhân viên thuộc chi nhánh mình quản lý, phân quyền vị trí làm việc.
    *   **Đồng bộ thực đơn cửa hàng:** Kích hoạt hoặc tạm ngưng phục vụ một số món ăn dựa trên tình trạng nguyên liệu thực tế tại chi nhánh.
    *   **Quản trị kho & Yêu cầu nhập hàng:** Theo dõi số lượng tồn kho nguyên vật liệu. Tự động hoặc thủ công tạo phiếu yêu cầu nhập hàng (Import Request) gửi lên tổng công ty khi kho sắp cạn.
    *   **Báo cáo doanh thu & Phân tích:** Xem biểu đồ trực quan về doanh thu chi nhánh theo thời gian, thống kê các món ăn bán chạy nhất để tối ưu hóa lượng nhập hàng.

### 3.3. Phân Hệ Giám Đốc Vận Hành (Operations Director)
*   **Đối tượng:** Giám đốc vận hành chuỗi (Operations Director).
*   **Đường dẫn:** `/staff/operations/*`
*   **Chức năng chính:**
    *   **Quản lý danh mục chi nhánh:** Quản lý danh sách các cửa hàng trong chuỗi, gán Quản lý cửa hàng theo số điện thoại tài khoản.
    *   **Quản trị Master Menu:** Tạo mới món ăn, cấu hình hình ảnh, mô tả, và thiết lập mức giá cơ sở cho toàn hệ thống.
    *   **Chuỗi cung ứng tổng:** Quản lý danh sách nguyên vật liệu, cấu hình nhà cung cấp và định mức nguyên vật liệu (BOM - Bill of Materials) cho từng món ăn.
    *   **Điều phối kho vận toàn chuỗi:** Phê duyệt các yêu cầu nhập hàng từ các chi nhánh, tạo lệnh điều phối chuyển kho nguyên vật liệu giữa các chi nhánh lân cận để tối ưu chi phí vận chuyển.
    *   **Quản lý chính sách (Policies):** Thiết lập các chính sách chiết khấu, phân vai trò, và quy trình xử lý đơn hàng.

### 3.4. Phân Hệ Đặt Món Trực Tuyến (Delivery Portal)
*   **Đối tượng:** Khách hàng mua trực tuyến.
*   **Đường dẫn:** `/delivery`
*   **Chức năng chính:**
    *   **Xem thực đơn & Combo trực tuyến:** Duyệt danh sách các món ăn kèm giá bán trực tuyến, xem các combo tiết kiệm được thiết kế sẵn.
    *   **Quản lý giỏ hàng trực tuyến:** Thêm món ăn vào giỏ hàng cá nhân, tùy chỉnh số lượng.
    *   **Đặt hàng giao tận nơi:** Nhập thông tin người nhận, địa chỉ giao hàng chi tiết, số điện thoại liên hệ và ghi chú giao hàng.
    *   **Quản lý tài khoản & Tích điểm:** Đăng nhập để xem lịch sử đơn hàng, kiểm tra số điểm tích lũy hiện có và hạng thành viên.

---

## 4. Chi Tiết Mô Hình Thực Thể Cơ Sở Dữ Liệu

Các thực thể cơ sở dữ liệu được định nghĩa chặt chẽ trong thư mục [Models](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models) để phản ánh chính xác các quy trình nghiệp vụ:

*   **Tài khoản & Người dùng:**
    *   [Account.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Account.cs) & [User.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/User.cs): Lưu trữ thông tin định danh, mật khẩu băm (BCrypt) và liên kết tài khoản.
    *   [Role.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Role.cs): Quản lý các vai trò trong hệ thống (Staff, Store Manager, Operations Director, Customer).
*   **Chi nhánh & Menu:**
    *   [Branch.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Branch.cs) & [Store.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Store.cs): Thông tin chi tiết về từng cửa hàng vật lý và kho hàng trực thuộc.
    *   [Dish.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Dish.cs): Thông tin chi tiết món ăn (tên, mô tả, giá cả, hình ảnh, phân loại).
    *   [MasterMenuItem.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/MasterMenuItem.cs): Quản trị trạng thái và giá bán của món ăn trên toàn bộ hệ thống menu tổng.
*   **Giao dịch & Ca làm việc:**
    *   [Shift.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Shift.cs): Ghi lại lịch sử mở/đóng ca của nhân viên thu ngân kèm thông tin tiền mặt đối chiếu.
    *   [Order.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Order.cs) & [OrderItem.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/OrderItem.cs): Chi tiết đơn hàng, trạng thái (Chờ xử lý, Đang nấu, Đã giao, Hủy) và danh sách món ăn trong hóa đơn.
*   **Kho vận & Chuỗi cung ứng:**
    *   [Ingredient.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Ingredient.cs): Thông tin nguyên liệu (Đơn vị tính, số lượng cảnh báo tối thiểu).
    *   [BomLine.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/BomLine.cs): Công thức chế biến (Định mức nguyên liệu cấu thành nên một món ăn) phục vụ việc tự động trừ kho khi bán hàng.
    *   [Supplier.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/Supplier.cs): Danh bạ các nhà cung cấp nguyên vật liệu.
    *   [ImportRequest.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/ImportRequest.cs): Phiếu yêu cầu nhập hàng từ chi nhánh.
    *   [TransferRequest.cs](file:///c:/Users/LOQ/Downloads/VNL-FastFood-20260517T021015Z-3-001/VNL-FastFood/VNL-FastFood.Server/Models/TransferRequest.cs): Lệnh điều động luân chuyển hàng hóa giữa các kho chi nhánh.

---

## 5. Quy Trình Nghiệp Vụ Cốt Lõi

### A. Luồng Đơn Hàng POS tại Quầy
1.  **Mở Ca:** Nhân viên đăng nhập vào cổng POS -> Click **Mở ca** -> Nhập số tiền mặt đầu ca.
2.  **Order Món:** Thu ngân thêm các món ăn khách gọi vào giỏ hàng. Nhập số điện thoại khách hàng để kiểm tra thành viên và tích điểm.
3.  **Khuyến Mãi:** Áp dụng coupon hoặc trừ điểm thưởng trực tiếp vào hóa đơn nếu khách hàng yêu cầu.
4.  **Thanh Toán:** Nhấn **Thanh Toán** -> Lựa chọn phương thức thanh toán (Tiền mặt / Chuyển khoản) -> Gửi yêu cầu lên server qua API `POST /Order/{id}/checkout`. Hệ thống in hóa đơn và tự động khởi tạo một đơn trống tiếp theo.
5.  **Đóng Ca:** Cuối ngày, thu ngân chọn **Đóng ca**, nhập số tiền thực tế đếm được. Hệ thống ghi nhận chênh lệch (nếu có) và đóng ca làm việc trên hệ thống qua API `POST /Shift/{id}/close`.

### B. Luồng Nhập Hàng & Chuỗi Cung Ứng
1.  **Cảnh Báo Tồn Kho:** Cửa hàng trưởng phát hiện nguyên liệu sắp hết trên giao diện quản trị kho `/staff/manager/inventory`.
2.  **Yêu Cầu Nhập Hàng:** Tạo phiếu yêu cầu nhập hàng mới, chọn danh sách nguyên liệu và số lượng cần bổ sung gửi lên tổng công ty.
3.  **Xét Duyệt Vận Hành:** Giám đốc vận hành nhận được thông báo tại cổng `/staff/operations/supplies`. Tại đây có 2 phương án xử lý:
    *   *Phương án 1 (Mua mới):* Phê duyệt nhập hàng trực tiếp từ nhà cung cấp liên kết.
    *   *Phương án 2 (Luân chuyển nội bộ):* Nếu một chi nhánh lân cận đang dư thừa nguyên liệu đó, Giám đốc tạo lệnh điều phối chuyển kho (Transfer Request) để tối ưu chi phí và hạn chế quá hạn nguyên vật liệu.
4.  **Nhập Kho Thực Tế:** Chi nhánh nhận hàng, xác nhận số lượng thực tế nhận được để hệ thống tự động cộng dồn số lượng tồn kho.

---

## 6. Các Điểm Sáng Về Kỹ Thuật Trong Dự Án

1.  **Cơ Chế Offline Mock:**
    Khi máy chủ Backend không hoạt động hoặc gặp sự cố mạng, ứng dụng Frontend có thể tự động chuyển sang chế độ **Offline Mock**. Cho phép nhân viên trải nghiệm giao diện và thao tác giả lập thông qua dữ liệu lưu tạm trong `Zustand store` cục bộ mà không làm gián đoạn trải nghiệm thử nghiệm.
2.  **Hỗ Trợ .NET Aspire Orchestration:**
    Dự án được cấu trúc hóa để sẵn sàng nâng cấp lên hệ sinh thái Cloud-native. Việc tích hợp **Aspire AppHost** giúp việc theo dõi log (telemetry), giám sát hiệu năng (dashboard) và quản lý cấu hình các service trở nên đơn giản hơn bao giờ hết.
3.  **Hệ Thống Phân Quyền Bảo Mật Đa Tầng:**
    Xác thực JWT token chặt chẽ ở cả client-side (bảo vệ các router của React bằng PrivateRoutes) lẫn server-side (sử dụng các chính sách phân quyền `[Authorize(Policy = "...")]` của ASP.NET Core).
4.  **Tự Động Đồng Bộ Dữ Liệu DTO:**
    Giải quyết triệt để sự xung đột về quy tắc đặt tên biến giữa C# (PascalCase) và JavaScript (camelCase) thông qua hệ thống Mapper trung gian. Giúp code frontend sạch đẹp và đúng chuẩn TypeScript.

---

## 7. Trạng Thái Phát Triển & Lộ Trình (Roadmap)

Dự án hiện đã hoàn thành các giai đoạn nền tảng cốt lõi:
*   [x] **Giai đoạn 1:** JWT Auth, băm mật khẩu BCrypt, phân quyền API, và thiết lập cấu hình CORS.
*   [x] **Giai đoạn 2:** Nối API luồng POS hoàn chỉnh với database SQL Server thực tế (Ca làm việc, đặt món, thanh toán).
*   [x] **Giai đoạn 3:** Hoàn thành cổng Giám đốc vận hành (Quản lý chi nhánh, Master menu, phê duyệt cung ứng cơ bản).
*   [x] **Giai đoạn 4:** Hoàn thành cổng Quản lý cửa hàng (Quản lý nhân viên chi nhánh, đồng bộ menu, quản trị kho và gửi yêu cầu nhập hàng).
*   [ ] **Giai đoạn 5 (Sắp tới):** Hoàn thiện cổng đặt hàng trực tuyến (Delivery Portal) cho khách hàng và luồng đồng bộ đơn đặt hàng online về các chi nhánh gần nhất.
*   [ ] **Giai đoạn 6:** Kiểm thử tích hợp tự động toàn diện và đóng gói Docker container để sẵn sàng deploy Cloud.
