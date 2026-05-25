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
            var order = await _context.Orders
                .Include(o => o.Items)
                .Where(o => o.OrderType == "pos" && o.Status == "pending")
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
            var activeShift = await _context.Shifts
                .Where(s => s.Status == "open")
                .FirstOrDefaultAsync();

            var order = new Order
            {
                OrderCode = $"ORD{DateTime.Now:yyMMddHHmmss}",
                OrderType = "pos",
                Status = "pending",
                ShiftID = activeShift?.ShiftID,
                CashierPhone = activeShift?.CashierPhone,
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

            RecalculateOrder(order);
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
            }
            else
            {
                item.Quantity = req.Quantity;
                item.LineTotal = item.UnitPrice * item.Quantity;
            }

            RecalculateOrder(order);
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
            RecalculateOrder(order);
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
            RecalculateOrder(order);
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
            RecalculateOrder(order);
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
            RecalculateOrder(order);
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
            RecalculateOrder(order);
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
                PaymentMethod = "cod"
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
            order.Total = subtotal + order.ShippingFee;
            order.Items = items;

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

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

            if (order.Status == "completed")
                return Ok(new { ok = true, message = "Đơn hàng này đã được thanh toán trước đó.", order = await MapToDto(order) });

            order.Status = "completed";
            order.PaymentMethod = req.PaymentMethod;
            order.ReceivedAmount = req.ReceivedAmount;
            order.ChangeAmount = req.ReceivedAmount - order.Total;
            order.PaidAt = DateTime.Now;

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
            return Ok(new { ok = true, status = order.Status });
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
        // HÀM TÍNH TOÁN LẠI ĐƠN HÀNG
        // ========================================================
        private void RecalculateOrder(Order order)
        {
            order.Subtotal = order.Items.Sum(i => i.LineTotal);
            order.VatAmount = 0; // VAT 0%
            order.Total = order.Subtotal + order.VatAmount + order.ShippingFee
                        - order.PromotionDiscount - order.LoyaltyDiscount;
            if (order.Total < 0) order.Total = 0;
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
        public List<DeliveryOrderItemRequest> Items { get; set; } = new();
    }

    public class DeliveryOrderItemRequest
    {
        public int DishID { get; set; }
        public int Quantity { get; set; }
    }
}
