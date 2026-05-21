using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/admin")]
    [Authorize(Policy = AuthPolicies.Director)]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ========================================================
        // 1. L?Y DANH SÁCH ÐON HÀNG (Cho Qu?n lý & Nhân viên POS)
        // ========================================================
        [HttpGet("orders")]
        public async Task<IActionResult> GetOrders([FromQuery] string? storeId)
        {
            // N?u có truy?n storeId thì l?y don c?a chi nhánh dó, không thì l?y h?t (dành cho Giám d?c)
            var query = _context.Orders
                .Include(o => o.Items!)
                    
                .AsQueryable();

            // N?u DB c?a ní có luu StoreID trong Order thì thêm dòng l?c du?i dây
            // if (!string.IsNullOrEmpty(storeId)) { query = query.Where(o => o.StoreID == storeId); }

            var orders = await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
            return Ok(orders);
        }

        // ========================================================
        // 2. C?P NH?T TR?NG THÁI ÐON HÀNG (POS / Qu?n lý)
        // ========================================================
        [HttpPut("orders/{orderId}/status")]
        public async Task<IActionResult> UpdateOrderStatus(int orderId, [FromBody] UpdateStatusRequest req)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return NotFound(new { ok = false, message = "Không tìm th?y don hàng!" });

            // Các tr?ng thái: placed -> preparing -> delivering -> completed -> cancelled
            order.Status = req.Status;
            await _context.SaveChangesAsync();

            return Ok(new { ok = true, message = "C?p nh?t tr?ng thái thành công!", status = order.Status });
        }

        // ========================================================
        // 3. TH?NG KÊ DOANH THU (Dành cho Giám d?c v?n hành)
        // ========================================================
        [HttpGet("dashboard/revenue")]
        public async Task<IActionResult> GetRevenueStats()
        {
            var totalRevenue = await _context.Orders
                .Where(o => o.Status == "completed")
                .SumAsync(o => o.Total);

            var totalOrders = await _context.Orders.CountAsync();

            var pendingOrders = await _context.Orders.CountAsync(o => o.Status == "placed");

            return Ok(new
            {
                ok = true,
                totalRevenue = totalRevenue,
                totalOrders = totalOrders,
                pendingOrders = pendingOrders
            });
        }
    }

    public class UpdateStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
