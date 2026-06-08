using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Staff)]
    public class OrderController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrderController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ========================================================
        // 1. LẤY ĐƠN HÀNG POS HIỆN TẠI (ĐANG PENDING)
        // ========================================================
        [HttpGet("active")]
        public async Task<IActionResult> GetActiveOrder()
        {
            var storeId = User.FindFirst("branchId")?.Value;
            var order = await _context.Orders
                .Include(o => o.Items)
                .Where(o => o.OrderType == "pos" && o.Status == "pending" && o.StoreID == storeId)
                .OrderByDescending(o => o.CreatedAt)
                .FirstOrDefaultAsync();

            if (order == null) return Ok(null);
            var dto = await MapToDto(order);
            return Ok(dto);
        }

        // ========================================================
        // 2. TẠO ĐƠN HÀNG POS MỚI
        // ========================================================
        [HttpPost]
        public async Task<IActionResult> CreateOrder()
        {
            var storeId = User.FindFirst("branchId")?.Value;
            var activeShift = await _context.Shifts
                .Where(s => s.Status == "open" && s.StoreID == storeId)
                .FirstOrDefaultAsync();

            if (activeShift != null)
            {
                var cashierUser = await _context.Users
                    .FirstOrDefaultAsync(u => u.PhoneNumber == activeShift.CashierPhone);
                if (cashierUser != null)
                {
                    storeId = cashierUser.StoreID;
                }
            }

            var order = new Order
            {
                OrderCode = $"ORD{DateTime.Now:yyMMddHHmmss}",
                OrderType = "pos",
                Status = "pending",
                ShiftID = activeShift?.ShiftID,
                CashierPhone = activeShift?.CashierPhone,
                StoreID = storeId,
                CreatedAt = DateTime.Now,
                PaymentMethod = "cash"
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            var dto = await MapToDto(order);
            return Ok(dto);
        }

        // ========================================================
        // 3. THÊM MÓN ĂN VÀO ĐƠN HÀNG
        // ========================================================
        [HttpPost("{orderId}/items")]
        public async Task<IActionResult> AddItem(int orderId, [FromBody] AddOrderItemRequest req)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            var dish = await _context.Dishes.FindAsync(req.DishID);
            if (dish == null) return BadRequest(new { ok = false, message = "Món ăn không tồn tại." });

            // Kiểm tra xem đã tồn tại món này trong đơn chưa
            var existingItem = order.Items.FirstOrDefault(i => i.DishID == req.DishID);
            if (existingItem != null)
            {
                existingItem.Quantity += req.Quantity;
                existingItem.LineTotal = existingItem.UnitPrice * existingItem.Quantity;
            }
            else
            {
                var item = new OrderItem
                {
                    OrderID = orderId,
                    DishID = req.DishID,
                    DishName = dish.DishName,
                    UnitPrice = dish.Price,
                    Quantity = req.Quantity,
                    LineTotal = dish.Price * req.Quantity
                };
                _context.OrderItems.Add(item);
            }

            await RecalculateOrderAsync(order);
            await _context.SaveChangesAsync();

            // Load lại đơn để trả về
            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(dto);
        }

        // ========================================================
        // 4. CẬP NHẬT SỐ LƯỢNG MÓN ĂN
        // ========================================================
        [HttpPut("{orderId}/items/{itemId}")]
        public async Task<IActionResult> UpdateItem(int orderId, int itemId, [FromBody] UpdateOrderItemRequest req)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            var item = order.Items.FirstOrDefault(i => i.OrderItemID == itemId);
            if (item == null) return NotFound(new { ok = false, message = "Không tìm thấy món ăn trong đơn." });

            if (req.Quantity <= 0)
            {
                _context.OrderItems.Remove(item);
                order.Items.Remove(item);
            }
            else
            {
                item.Quantity = req.Quantity;
                item.LineTotal = item.UnitPrice * item.Quantity;
            }

            await RecalculateOrderAsync(order);
            await _context.SaveChangesAsync();

            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(dto);
        }

        // ========================================================
        // 5. XÓA MÓN ĂN KHỎI ĐƠN HÀNG
        // ========================================================
        [HttpDelete("{orderId}/items/{itemId}")]
        public async Task<IActionResult> RemoveItem(int orderId, int itemId)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            var item = order.Items.FirstOrDefault(i => i.OrderItemID == itemId);
            if (item == null) return NotFound(new { ok = false, message = "Không tìm thấy món ăn trong đơn." });

            _context.OrderItems.Remove(item);
            order.Items.Remove(item);
            await RecalculateOrderAsync(order);
            await _context.SaveChangesAsync();

            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(dto);
        }

        // ========================================================
        // 6. CẬP NHẬT GHI CHÚ ĐƠN HÀNG
        // ========================================================
        [HttpPut("{orderId}/note")]
        public async Task<IActionResult> UpdateNote(int orderId, [FromBody] UpdateNoteRequest req)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            order.Note = req.Note;
            await _context.SaveChangesAsync();

            return Ok(new { ok = true, message = "Cập nhật ghi chú thành công." });
        }

        // ========================================================
        // 7. ÁP DỤNG MÃ GIẢM GIÁ
        // ========================================================
        [HttpPost("{orderId}/promotion")]
        public async Task<IActionResult> ApplyPromotion(int orderId, [FromBody] ApplyPromotionRequest req)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            var promotion = await _context.Promotions.FindAsync(req.PromotionID);
            if (promotion == null || !promotion.IsActive)
                return BadRequest(new { ok = false, message = "Mã giảm giá không tồn tại hoặc đã hết hạn." });

            if (promotion.ApplicableChannel != "all" && promotion.ApplicableChannel.ToLower() != "pos")
                return BadRequest(new { ok = false, message = "Khuyến mãi này không áp dụng cho kênh tại quầy." });

            if (order.Subtotal < promotion.MinSubtotal)
                return BadRequest(new { ok = false, message = $"Đơn hàng chưa đạt tối thiểu {promotion.MinSubtotal:N0}đ để áp dụng." });

            // Tính chiết khấu
            decimal discount = 0;
            if (promotion.DiscountType == "percent")
            {
                discount = order.Subtotal * promotion.DiscountValue / 100m;
            }
            else
            {
                discount = promotion.DiscountValue;
            }

            order.PromotionID = promotion.PromotionID;
            order.PromotionDiscount = discount;
            await RecalculateOrderAsync(order);
            await _context.SaveChangesAsync();

            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(dto);
        }

        // ========================================================
        // 8. HỦY MÃ GIẢM GIÁ
        // ========================================================
        [HttpDelete("{orderId}/promotion")]
        public async Task<IActionResult> RemovePromotion(int orderId)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            order.PromotionID = null;
            order.PromotionDiscount = 0;
            await RecalculateOrderAsync(order);
            await _context.SaveChangesAsync();

            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(dto);
        }

        // ========================================================
        // 9. ĐỔI ĐIỂM TÍCH LŨY
        // ========================================================
        [HttpPost("{orderId}/redeem-points")]
        public async Task<IActionResult> RedeemPoints(int orderId, [FromBody] RedeemPointsRequest req)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            if (string.IsNullOrEmpty(order.CustomerPhone))
                return BadRequest(new { ok = false, message = "Chưa gắn khách hàng vào đơn hàng." });

            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Phone == order.CustomerPhone);
            if (customer == null)
                return BadRequest(new { ok = false, message = "Không tìm thấy khách hàng." });

            if (req.Points > customer.LoyaltyPoints)
                return BadRequest(new { ok = false, message = $"Khách hàng chỉ có {customer.LoyaltyPoints} điểm." });

            // Quy đổi: 100 điểm = 10,000 VND
            decimal discount = req.Points * 100m;

            order.RedeemedPoints = req.Points;
            order.CustomerPointsSnapshot = customer.LoyaltyPoints;
            order.LoyaltyDiscount = discount;
            await RecalculateOrderAsync(order);
            await _context.SaveChangesAsync();

            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(dto);
        }

        // ========================================================
        // 10. HỦY ĐỔI ĐIỂM
        // ========================================================
        [HttpDelete("{orderId}/redeem-points")]
        public async Task<IActionResult> CancelRedeemPoints(int orderId)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            order.RedeemedPoints = null;
            order.LoyaltyDiscount = 0;
            await RecalculateOrderAsync(order);
            await _context.SaveChangesAsync();

            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(dto);
        }

        // ========================================================
        // 11. THANH TOÁN ĐƠN HÀNG POS
        // ========================================================
        [HttpPost("{orderId}/checkout")]
        public async Task<IActionResult> Checkout(int orderId, [FromBody] CheckoutOrderRequest req)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            if (order.Status == "completed")
                return BadRequest(new { ok = false, message = "Đơn hàng này đã thanh toán rồi." });

            order.Status = "completed";
            order.PaymentMethod = req.PaymentMethod;
            order.ReceivedAmount = req.ReceivedAmount;
            order.ChangeAmount = req.ReceivedAmount - order.Total;
            order.PaidAt = DateTime.Now;

            // Gắn đơn hàng vào ca đang mở hiện tại nếu là đơn POS
            if (order.OrderType == "pos")
            {
                var storeId = order.StoreID ?? User.FindFirst("branchId")?.Value;
                var activeShift = await _context.Shifts
                    .Where(s => s.Status == "open" && s.StoreID == storeId)
                    .FirstOrDefaultAsync();
                if (activeShift != null)
                {
                    order.ShiftID = activeShift.ShiftID;
                    order.CashierPhone = activeShift.CashierPhone;
                    
                    var cashierUser = await _context.Users
                        .FirstOrDefaultAsync(u => u.PhoneNumber == activeShift.CashierPhone);
                    if (cashierUser != null)
                    {
                        order.StoreID = cashierUser.StoreID;
                    }
                }
            }

            // Xử lý điểm thành viên
            if (!string.IsNullOrEmpty(order.CustomerPhone))
            {
                var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Phone == order.CustomerPhone);
                if (customer != null)
                {
                    // Khấu trừ điểm đã tiêu
                    if (order.RedeemedPoints.HasValue && order.RedeemedPoints.Value > 0)
                    {
                        customer.LoyaltyPoints -= order.RedeemedPoints.Value;
                    }

                    // Cộng điểm mới: 10% giá trị đơn hàng (1 điểm = 1,000 VND)
                    int earnedPoints = (int)(order.Total / 1000m * 0.1m);
                    customer.LoyaltyPoints += earnedPoints;
                }
            }

            await _context.SaveChangesAsync();

            // === TRỪ KHO CHI NHÁNH SAU THANH TOÁN ===
            await DeductBranchInventory(order);

            var updated = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.OrderID == orderId);
            var dto = await MapToDto(updated);
            return Ok(new { ok = true, message = "Thanh toán thành công!", order = dto });
        }

        // ========================================================
        // 12. TẠO ĐƠN HÀNG DELIVERY (GIỮ LẠI ENDPOINT CŨ)
        // ========================================================
        [AllowAnonymous]
        [HttpPost("create")]
        public async Task<IActionResult> CreateDeliveryOrder([FromBody] CreateDeliveryOrderRequest req)
        {
            var storeId = req.StoreID;
            if (string.IsNullOrEmpty(storeId) && !string.IsNullOrEmpty(req.DeliveryAddress))
            {
                var addr = req.DeliveryAddress.ToLower();
                if (addr.Contains("đà nẵng") || addr.Contains("hòa khánh"))
                {
                    storeId = "CN_S003"; // Chi nhánh Đà Nẵng- Hòa Khánh Bắc
                }
                else if (addr.Contains("huế") || addr.Contains("lê lợi") || addr.Contains("hùng vương"))
                {
                    storeId = "S001"; // Chi nhánh Huế - Lê Lợi làm mặc định
                }
                else
                {
                    storeId = "S001"; // Mặc định chung
                }
            }

            var order = new Order
            {
                OrderCode = $"DLV{DateTime.Now:yyMMddHHmmss}",
                OrderType = "delivery",
                Status = "placed",
                CustomerPhone = req.CustomerPhone,
                CustomerName = req.CustomerName,
                Note = req.Note,
                ShippingFee = req.ShippingFee,
                CreatedAt = DateTime.Now,
                PaymentMethod = string.IsNullOrEmpty(req.PaymentMethod) ? "cod" : req.PaymentMethod,
                StoreID = storeId,
                DeliveryAddress = req.DeliveryAddress
            };

            decimal subtotal = 0;
            var items = new List<OrderItem>();

            foreach (var reqItem in req.Items)
            {
                var dish = await _context.Dishes.FindAsync(reqItem.DishID);
                if (dish == null) continue;

                var item = new OrderItem
                {
                    DishID = dish.DishID,
                    DishName = dish.DishName,
                    UnitPrice = dish.Price,
                    Quantity = reqItem.Quantity,
                    LineTotal = dish.Price * reqItem.Quantity
                };
                items.Add(item);
                subtotal += item.LineTotal;
            }

            order.Subtotal = subtotal;

            decimal discount = 0;
            if (!string.IsNullOrEmpty(req.PromotionCode))
            {
                var now = DateTime.Now;
                var promotion = await _context.Promotions
                    .FirstOrDefaultAsync(p => p.Code.ToUpper() == req.PromotionCode.Trim().ToUpper() 
                        && p.IsActive 
                        && (p.StartDate == null || p.StartDate <= now)
                        && (p.EndDate == null || p.EndDate >= now)
                        && (p.ApplicableChannel == "all" || p.ApplicableChannel.ToLower() == "delivery"));
                
                if (promotion != null && subtotal >= promotion.MinSubtotal)
                {
                    var isFreeship = promotion.Code.ToUpper().Contains("FREESHIP");
                    if (isFreeship)
                    {
                        discount = Math.Min(Math.Max(promotion.DiscountValue, 30000m), order.ShippingFee);
                    }
                    else
                    {
                        if (promotion.DiscountType == "percent")
                        {
                            discount = subtotal * promotion.DiscountValue / 100m;
                        }
                        else
                        {
                            discount = promotion.DiscountValue;
                        }
                    }
                    order.PromotionID = promotion.PromotionID;
                    order.PromotionDiscount = discount;
                }
            }

            order.Total = Math.Max(subtotal + order.ShippingFee - discount, 0);
            order.Items = items;

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // === TRỪ KHO CHI NHÁNH SAU ĐẶT HÀNG DELIVERY ===
            await DeductBranchInventory(order);

            var dto = await MapToDto(order);
            return Ok(new { ok = true, message = "Đặt hàng delivery thành công!", order = dto });
        }

        // ========================================================
        // 13. TRACKING ĐƠN HÀNG PUBLIC
        // ========================================================
        [AllowAnonymous]
        [HttpGet("track/{orderCode}")]
        public async Task<IActionResult> TrackOrder(string orderCode, [FromQuery] string? phone = null)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.OrderCode == orderCode);

            if (order == null)
            {
                return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });
            }

            if (!string.IsNullOrEmpty(order.CustomerPhone) && order.CustomerPhone != phone)
            {
                return BadRequest(new { ok = false, message = "Số điện thoại không khớp với đơn hàng." });
            }

            var dto = await MapToDto(order);
            return Ok(dto);
        }

        // ========================================================
        // 14. LẤY CHI TIẾT ĐƠN HÀNG GIẢ LẬP (KHÔNG CẦN LOGIN)
        // ========================================================
        [AllowAnonymous]
        [HttpGet("{orderId}/mock-details")]
        public async Task<IActionResult> GetMockDetails(int orderId)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return NotFound(new { ok = false, message = "Đơn hàng không tồn tại." });
            return Ok(new { ok = true, orderCode = order.OrderCode, total = order.Total, status = order.Status });
        }

        // ========================================================
        // 15. THANH TOÁN GIẢ LẬP TỪ ĐIỆN THOẠI (KHÔNG CẦN LOGIN)
        // ========================================================
        [AllowAnonymous]
        [HttpPost("{orderId}/mock-checkout")]
        public async Task<IActionResult> MockCheckout(int orderId, [FromBody] CheckoutOrderRequest req)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            if (order.PaidAt.HasValue)
                return Ok(new { ok = true, message = "Đơn hàng này đã được thanh toán trước đó.", order = await MapToDto(order) });

            if (order.OrderType == "delivery")
            {
                order.Status = "placed";
            }
            else
            {
                order.Status = "completed";
            }
            order.PaymentMethod = req.PaymentMethod;
            order.ReceivedAmount = req.ReceivedAmount;
            order.ChangeAmount = req.ReceivedAmount - order.Total;
            order.PaidAt = DateTime.Now;

            // Gắn đơn hàng vào ca đang mở hiện tại nếu là đơn POS
            if (order.OrderType == "pos")
            {
                var storeId = order.StoreID;
                var activeShift = await _context.Shifts
                    .Where(s => s.Status == "open" && s.StoreID == storeId)
                    .FirstOrDefaultAsync();
                if (activeShift != null)
                {
                    order.ShiftID = activeShift.ShiftID;
                    order.CashierPhone = activeShift.CashierPhone;
                    
                    var cashierUser = await _context.Users
                        .FirstOrDefaultAsync(u => u.PhoneNumber == activeShift.CashierPhone);
                    if (cashierUser != null)
                    {
                        order.StoreID = cashierUser.StoreID;
                    }
                }
            }

            // Xử lý điểm thành viên
            if (!string.IsNullOrEmpty(order.CustomerPhone))
            {
                var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Phone == order.CustomerPhone);
                if (customer != null)
                {
                    // Khấu trừ điểm đã tiêu
                    if (order.RedeemedPoints.HasValue && order.RedeemedPoints.Value > 0)
                    {
                        customer.LoyaltyPoints -= order.RedeemedPoints.Value;
                    }

                    // Cộng điểm mới: 10% giá trị đơn hàng (1 điểm = 1,000 VND)
                    int earnedPoints = (int)(order.Total / 1000m * 0.1m);
                    customer.LoyaltyPoints += earnedPoints;
                }
            }

            await _context.SaveChangesAsync();

            // === TRỪ KHO CHI NHÁNH SAU THANH TOÁN GIẢ LẬP ===
            await DeductBranchInventory(order);

            var dto = await MapToDto(order);
            return Ok(new { ok = true, message = "Thanh toán giả lập thành công!", order = dto });
        }

        // ========================================================
        // 16. LẤY TRẠNG THÁI ĐƠN HÀNG ĐỂ POLLING (KHÔNG CẦN LOGIN)
        // ========================================================
        [AllowAnonymous]
        [HttpGet("{orderId}/status")]
        public async Task<IActionResult> GetOrderStatus(int orderId)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return NotFound(new { ok = false, message = "Đơn hàng không tồn tại." });
            return Ok(new { 
                ok = true, 
                status = order.Status, 
                isPaid = order.PaidAt.HasValue, 
                paymentMethod = order.PaymentMethod 
            });
        }

        // ========================================================
        // 17. LẤY CHI TIẾT ĐƠN HÀNG ĐẦY ĐỦ (KHÔNG CẦN LOGIN)
        // ========================================================
        [AllowAnonymous]
        [HttpGet("{orderId}/details")]
        public async Task<IActionResult> GetOrderDetails(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                .FirstOrDefaultAsync(o => o.OrderID == orderId);

            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });
            return Ok(await MapToDto(order));
        }

        // ========================================================
        // 17b. LẤY DANH SÁCH CHI NHÁNH HOẠT ĐỘNG (KHÔNG CẦN LOGIN)
        // ========================================================
        [AllowAnonymous]
        [HttpGet("branches")]
        public async Task<IActionResult> GetActiveBranches()
        {
            var branches = await _context.Branches
                .Where(b => b.Status == "active")
                .Select(b => new {
                    branchID = b.BranchID,
                    name = b.Name,
                    address = b.Address,
                    city = b.City,
                    phone = b.Phone
                })
                .ToListAsync();
            return Ok(branches);
        }

        // ========================================================
        // 17c. LẤY DANH SÁCH ĐƠN ONLINE (DÀNH CHO NHÂN VIÊN CHI NHÁNH)
        // ========================================================
        [HttpGet("online")]
        public async Task<IActionResult> GetOnlineOrders([FromQuery] string? storeId = null)
        {
            var query = _context.Orders
                .Include(o => o.Items)
                .Where(o => o.OrderType == "delivery");

            if (!string.IsNullOrEmpty(storeId))
            {
                query = query.Where(o => o.StoreID == storeId);
            }

            var orders = await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
            
            var result = orders.Select(order => new {
                id = order.OrderID.ToString(),
                code = order.OrderCode,
                customerName = order.CustomerName ?? "Khách vãng lai",
                customerPhone = order.CustomerPhone ?? "",
                address = order.Note ?? "Giao hàng tận nơi",
                type = "delivery",
                channel = "Website",
                paymentMethod = order.PaymentMethod == "transfer" ? "prepaid-online" : "cash",
                paymentStatus = order.PaidAt.HasValue ? "paid" : "unpaid",
                status = MapDbStatusToOnlineStatus(order.Status),
                subtotal = order.Subtotal,
                discount = order.PromotionDiscount + order.LoyaltyDiscount,
                shippingFee = order.ShippingFee,
                total = order.Total,
                items = order.Items.Select(i => new {
                    id = i.OrderItemID.ToString(),
                    productId = $"dm-{i.DishID}",
                    name = i.DishName,
                    image = "/images/placeholder.png",
                    unitPrice = i.UnitPrice,
                    quantity = i.Quantity
                }).ToList(),
                createdAt = order.CreatedAt.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ"),
                timeline = new[] {
                    new {
                        id = $"t-{order.OrderID}-1",
                        status = "new",
                        time = order.CreatedAt.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ"),
                        actor = "System"
                    }
                }
            }).ToList();

            return Ok(result);
        }

        private static string MapDbStatusToOnlineStatus(string dbStatus)
        {
            return dbStatus.ToLower() switch
            {
                "placed" => "new",
                "confirmed" => "confirmed",
                "preparing" => "preparing",
                "delivering" => "delivering",
                "completed" => "completed",
                "rejected" => "rejected",
                _ => dbStatus.ToLower()
            };
        }

        // ========================================================
        // 17d. CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG ONLINE
        // ========================================================
        [HttpPatch("{orderId}/status")]
        public async Task<IActionResult> UpdateOnlineOrderStatus(int orderId, [FromBody] UpdateOrderStatusRequest req)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            string newStatus = req.Status.ToLower();
            if (newStatus == "new" || newStatus == "waiting-confirmation")
            {
                newStatus = "placed";
            }

            order.Status = newStatus;

            if (newStatus == "completed")
            {
                if (!order.PaidAt.HasValue)
                {
                    order.PaidAt = DateTime.Now;
                    order.ReceivedAmount = order.Total;
                    order.ChangeAmount = 0;
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Cập nhật trạng thái đơn hàng thành công." });
        }

        // ========================================================
        // HÀM TÍNH TOÁN LẠI ĐƠN HÀNG (BẤT ĐỒNG BỘ)
        // ========================================================
        private async Task RecalculateOrderAsync(Order order)
        {
            order.Subtotal = order.Items.Sum(i => i.LineTotal);

            if (order.Subtotal == 0)
            {
                order.PromotionID = null;
                order.PromotionDiscount = 0;
                order.RedeemedPoints = null;
                order.LoyaltyDiscount = 0;
            }
            else if (order.PromotionID.HasValue)
            {
                var promotion = await _context.Promotions.FindAsync(order.PromotionID.Value);
                if (promotion != null)
                {
                    if (order.Subtotal < promotion.MinSubtotal)
                    {
                        order.PromotionID = null;
                        order.PromotionDiscount = 0;
                    }
                    else
                    {
                        var isFreeship = promotion.Code.ToUpper().Contains("FREESHIP");
                        if (isFreeship)
                        {
                            order.PromotionDiscount = Math.Min(Math.Max(promotion.DiscountValue, 30000m), order.ShippingFee);
                        }
                        else
                        {
                            if (promotion.DiscountType == "percent")
                            {
                                order.PromotionDiscount = order.Subtotal * promotion.DiscountValue / 100m;
                            }
                            else
                            {
                                order.PromotionDiscount = promotion.DiscountValue;
                            }
                        }
                    }
                }
            }

            if (order.LoyaltyDiscount > 0 && order.RedeemedPoints.HasValue && !string.IsNullOrEmpty(order.CustomerPhone))
            {
                var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Phone == order.CustomerPhone);
                if (customer != null)
                {
                    if (order.RedeemedPoints.Value > customer.LoyaltyPoints)
                    {
                        order.RedeemedPoints = null;
                        order.LoyaltyDiscount = 0;
                    }
                    else
                    {
                        order.LoyaltyDiscount = order.RedeemedPoints.Value * 100m;
                    }
                }
            }

            order.VatAmount = 0; // VAT 0%
            order.Total = order.Subtotal + order.VatAmount + order.ShippingFee
                        - order.PromotionDiscount - order.LoyaltyDiscount;
            if (order.Total < 0) order.Total = 0;
        }

        // ========================================================
        // TRỪ TỒN KHO CHI NHÁNH THEO BOM
        // ========================================================
        private async Task DeductBranchInventory(Order order)
        {
            var branchId = order.StoreID;

            // Lấy StoreID từ Shift nếu order.StoreID null
            if (string.IsNullOrEmpty(branchId) && order.ShiftID.HasValue)
            {
                var shift = await _context.Shifts.FindAsync(order.ShiftID.Value);
                if (shift != null)
                {
                    var cashierUser = await _context.Users.FirstOrDefaultAsync(u => u.PhoneNumber == shift.CashierPhone);
                    branchId = cashierUser?.StoreID;
                }
            }
            if (string.IsNullOrEmpty(branchId)) return;

            var items = order.Items?.ToList();
            if (items == null || items.Count == 0) return;

            var ingredientUsageMap = new Dictionary<int, decimal>();

            foreach (var item in items)
            {
                // Tìm MasterMenuItem tương ứng qua tên món
                var dishName = item.DishName;
                if (string.IsNullOrEmpty(dishName))
                {
                    var dish = await _context.Dishes.FindAsync(item.DishID);
                    dishName = dish?.DishName;
                }
                if (string.IsNullOrEmpty(dishName)) continue;

                var masterItem = await _context.MasterMenuItems
                    .FirstOrDefaultAsync(m => m.Name == dishName);
                if (masterItem == null) continue;

                // DANH SÁCH CÁC MÓN ĐƠN CẦN TRỪ KHO (Cặp: ID Món Đơn, Số Lượng Thực Tế)
                var itemsToDeduct = new List<(int MasterMenuItemID, int Quantity)>();

                if (masterItem.IsCombo)
                {
                    // Phân rã combo thành các món đơn thành phần
                    var combo = await _context.ChainCombos
                        .Include(c => c.Lines)
                        .FirstOrDefaultAsync(c => c.Name == masterItem.Name);

                    if (combo != null)
                    {
                        foreach (var line in combo.Lines)
                        {
                            itemsToDeduct.Add((line.MasterMenuItemID, item.Quantity));
                        }
                    }
                }
                else
                {
                    itemsToDeduct.Add((masterItem.MasterMenuItemID, item.Quantity));
                }

                // Trừ kho nguyên vật liệu cho từng món đơn
                foreach (var target in itemsToDeduct)
                {
                    var bomLines = await _context.BomLines
                        .Where(b => b.MasterMenuItemID == target.MasterMenuItemID)
                        .ToListAsync();

                    foreach (var bom in bomLines)
                    {
                        // Tính lượng tiêu hao: Quantity * BOM.Quantity * (1 + WastageRate/100)
                        decimal usage = target.Quantity * bom.Quantity * (1 + bom.WastageRate / 100m);

                        // Tìm đơn vị của nguyên liệu để chuyển đổi nếu cần
                        var ingredient = await _context.Ingredients.FindAsync(bom.IngredientID);
                        if (ingredient != null)
                        {
                            var bomUnit = bom.Unit?.Trim().ToLower();
                            var ingUnit = ingredient.Unit?.Trim().ToLower();

                            if (ingUnit == "kg" && (bomUnit == "g" || bomUnit == "gam" || bomUnit == "gram" || bomUnit == "grams"))
                            {
                                usage /= 1000m;
                            }
                            else if ((ingUnit == "lít" || ingUnit == "lit" || ingUnit == "l") && (bomUnit == "ml" || bomUnit == "mililit" || bomUnit == "milliliter" || bomUnit == "milliliters"))
                            {
                                usage /= 1000m;
                            }
                        }

                        if (ingredientUsageMap.ContainsKey(bom.IngredientID))
                        {
                            ingredientUsageMap[bom.IngredientID] += usage;
                        }
                        else
                        {
                            ingredientUsageMap[bom.IngredientID] = usage;
                        }
                    }
                }
            }

            // Thực hiện trừ kho thực tế một lần cho mỗi nguyên liệu
            foreach (var kvp in ingredientUsageMap)
            {
                var ingredientId = kvp.Key;
                var totalUsage = kvp.Value;

                var inv = await _context.BranchInventories
                    .FirstOrDefaultAsync(bi => bi.BranchID == branchId && bi.IngredientID == ingredientId);

                if (inv != null)
                {
                    inv.Quantity -= totalUsage;
                    inv.UpdatedAt = DateTime.Now;
                }
                else
                {
                    // Tạo mới với số lượng âm (cảnh báo sẽ hiển thị trên dashboard)
                    _context.BranchInventories.Add(new BranchInventory
                    {
                        BranchID = branchId,
                        IngredientID = ingredientId,
                        Quantity = -totalUsage,
                        UpdatedAt = DateTime.Now
                    });
                }
            }

            await _context.SaveChangesAsync();
        }

        private string BuildImageUrl(string imagePath)
        {
            if (string.IsNullOrEmpty(imagePath)) return string.Empty;
            if (imagePath.StartsWith("http") || imagePath.StartsWith("/images/")) return imagePath;

            var cleanPath = imagePath;
            if (cleanPath.StartsWith("/uploads/")) cleanPath = cleanPath.Substring(9);
            else if (cleanPath.StartsWith("uploads/")) cleanPath = cleanPath.Substring(8);

            return $"{Request.Scheme}://{Request.Host}/uploads/{cleanPath}";
        }

        private async Task<OrderDto?> MapToDto(Order? order)
        {
            if (order == null) return null;

            var dishIds = order.Items.Select(i => i.DishID).Distinct().ToList();
            var dishes = await _context.Dishes
                .Where(d => dishIds.Contains(d.DishID))
                .ToDictionaryAsync(d => d.DishID, d => d.ImagePath);

            var dto = new OrderDto
            {
                OrderID = order.OrderID,
                OrderCode = order.OrderCode,
                OrderType = order.OrderType,
                Status = order.Status,
                Subtotal = order.Subtotal,
                PromotionDiscount = order.PromotionDiscount,
                LoyaltyDiscount = order.LoyaltyDiscount,
                ShippingFee = order.ShippingFee,
                VatAmount = order.VatAmount,
                Total = order.Total,
                PaymentMethod = order.PaymentMethod,
                ReceivedAmount = order.ReceivedAmount,
                ChangeAmount = order.ChangeAmount,
                CustomerPhone = order.CustomerPhone,
                CustomerName = order.CustomerName,
                CustomerPointsSnapshot = order.CustomerPointsSnapshot,
                RedeemedPoints = order.RedeemedPoints,
                PromotionID = order.PromotionID,
                PromotionTitle = order.PromotionID.HasValue 
                    ? (await _context.Promotions.FindAsync(order.PromotionID.Value))?.Title 
                    : null,
                Note = order.Note,
                DeliveryAddress = order.DeliveryAddress,
                ShiftID = order.ShiftID,
                CashierPhone = order.CashierPhone,
                CreatedAt = order.CreatedAt,
                PaidAt = order.PaidAt,
                Items = order.Items.Select(i => new OrderItemDto
                {
                    OrderItemID = i.OrderItemID,
                    DishID = i.DishID,
                    DishName = i.DishName,
                    ImageUrl = dishes.TryGetValue(i.DishID, out var imgPath) ? BuildImageUrl(imgPath) : string.Empty,
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity,
                    LineTotal = i.LineTotal
                }).ToList()
            };

            return dto;
        }
    }

    // ===================== DTO BỔ SUNG =====================
    public class UpdateNoteRequest
    {
        public string Note { get; set; } = string.Empty;
    }

    public class ApplyPromotionRequest
    {
        public int PromotionID { get; set; }
    }

    public class UpdateOrderItemRequest
    {
        public int Quantity { get; set; }
    }

    public class CreateDeliveryOrderRequest
    {
        public string? CustomerPhone { get; set; }
        public string? CustomerName { get; set; }
        public string? Note { get; set; }
        public decimal ShippingFee { get; set; }
        public string? PaymentMethod { get; set; }
        public string? StoreID { get; set; }
        public string? DeliveryAddress { get; set; }
        public string? PromotionCode { get; set; }
        public List<DeliveryOrderItemRequest> Items { get; set; } = new();
    }

    public class UpdateOrderStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }

    public class DeliveryOrderItemRequest
    {
        public int DishID { get; set; }
        public int Quantity { get; set; }
    }
}
