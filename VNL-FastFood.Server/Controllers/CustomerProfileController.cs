using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/customer-profile")]
    [Authorize(Policy = AuthPolicies.Customer)]
    public class CustomerProfileController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CustomerProfileController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ========================================================
        // 1. L?Y L?CH S? ùON HùNG C?A KHùCH (ORDER HISTORY)
        // ========================================================
        [HttpGet("{customerId}/orders")]
        public async Task<IActionResult> GetOrderHistory(int customerId)
        {
            var orders = await _context.Orders
                .Where(o => o.CustomerPhone == _context.Customers.Find(customerId).Phone)
                .OrderByDescending(o => o.CreatedAt)
                // Select ra nh?ng thùng tin c?n thi?t cho mùn hùnh L?ch s?
                .Select(o => new {
                    o.OrderID,
                    o.OrderCode,
                    o.CreatedAt,
                    o.Total,
                    o.Status,
                    o.PaymentMethod
                })
                .ToListAsync();

            return Ok(orders);
        }

        // ========================================================
        // 2. L?Y S? ù?A CH? GIAO HùNG (ADDRESS BOOK)
        // ========================================================
        [HttpGet("{customerId}/addresses")]
        public async Task<IActionResult> GetAddresses(int customerId)
        {
            // L?y danh sùch d?a ch? d?a vùo CustomerID
            var addresses = await _context.CustomerAddresses
                .Where(a => a.CustomerID == customerId)
                .ToListAsync();

            return Ok(addresses);
        }

        // ========================================================
        // 3. THùM ù?A CH? GIAO HùNG M?I
        // ========================================================
        [HttpPost("addresses")]
        public async Task<IActionResult> AddAddress([FromBody] CustomerAddress req)
        {
            _context.CustomerAddresses.Add(req);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Thùm d?a ch? m?i thùnh cùng!", data = req });
        }
    }
}
