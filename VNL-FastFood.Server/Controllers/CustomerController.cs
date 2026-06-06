using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Staff)]
    public class CustomerController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CustomerController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ========================================================
        // 1. TÌM KIẾM KHÁCH HÀNG THEO SỐ ĐIỆN THOẠI
        // ========================================================
        [HttpGet]
        public async Task<IActionResult> SearchCustomer([FromQuery] string? phone)
        {
            if (string.IsNullOrEmpty(phone))
                return BadRequest(new { ok = false, message = "Vui lòng nhập số điện thoại." });

            var customer = await _context.Customers
                .FirstOrDefaultAsync(c => c.Phone == phone);

            if (customer == null)
                return NotFound(new { ok = false, message = "Không tìm thấy khách hàng." });

            return Ok(customer);
        }

        // ========================================================
        // 2. ĐĂNG KÝ KHÁCH HÀNG MỚI
        // ========================================================
        [HttpPost]
        public async Task<IActionResult> RegisterCustomer([FromBody] RegisterCustomerRequest req)
        {
            if (string.IsNullOrEmpty(req.Phone) || req.Phone.Length != 10 || !req.Phone.All(char.IsDigit))
                return BadRequest(new { ok = false, message = "Số điện thoại phải chứa đúng 10 chữ số." });

            var existing = await _context.Customers.FirstOrDefaultAsync(c => c.Phone == req.Phone);
            if (existing != null)
                return BadRequest(new { ok = false, message = "Số điện thoại này đã được đăng ký." });

            var customer = new Customer
            {
                FullName = req.FullName ?? "",
                Phone = req.Phone,
                Email = req.Email ?? "",
                LoyaltyPoints = 0
            };

            _context.Customers.Add(customer);
            await _context.SaveChangesAsync();

            return Ok(new { ok = true, message = "Đăng ký khách hàng thành công!", data = customer });
        }

        // ========================================================
        // 3. GẮN KHÁCH HÀNG VÀO ĐƠN HÀNG POS
        // ========================================================
        [HttpPost("attach/{orderId}")]
        public async Task<IActionResult> AttachToOrder(int orderId, [FromBody] AttachCustomerRequest req)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null)
                return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Phone == req.Phone);
            if (customer == null)
                return NotFound(new { ok = false, message = "Không tìm thấy khách hàng." });

            order.CustomerPhone = customer.Phone;
            order.CustomerName = customer.FullName;
            order.CustomerPointsSnapshot = customer.LoyaltyPoints;

            await _context.SaveChangesAsync();

            return Ok(new { ok = true, message = $"Đã gắn khách hàng {customer.FullName} vào đơn hàng.", customer });
        }

        // ========================================================
        // 4. GỠ KHÁCH HÀNG KHỎI ĐƠN HÀNG POS
        // ========================================================
        [HttpDelete("detach/{orderId}")]
        public async Task<IActionResult> DetachFromOrder(int orderId)
        {
            var order = await _context.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.OrderID == orderId);
            if (order == null)
                return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            order.CustomerPhone = null;
            order.CustomerName = null;
            order.CustomerPointsSnapshot = null;
            order.RedeemedPoints = null;
            order.LoyaltyDiscount = 0;
            order.VatAmount = 0;

            // Tính lại tổng tiền
            order.Total = order.Subtotal + order.VatAmount + order.ShippingFee
                        - order.PromotionDiscount - order.LoyaltyDiscount;
            if (order.Total < 0) order.Total = 0;

            await _context.SaveChangesAsync();

            return Ok(new { ok = true, message = "Đã gỡ khách hàng khỏi đơn hàng." });
        }
    }

    // ===================== DTO =====================
    public class RegisterCustomerRequest
    {
        public string? FullName { get; set; }
        public string Phone { get; set; } = string.Empty;
        public string? Email { get; set; }
    }

    public class AttachCustomerRequest
    {
        public string Phone { get; set; } = string.Empty;
    }
}
