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
        // 1. L?Y L?CH S? �ON H�NG C?A KH�CH (ORDER HISTORY)
        // ========================================================
        [HttpGet("{customerId}/orders")]
        public async Task<IActionResult> GetOrderHistory(int customerId)
        {
            var orders = await _context.Orders
                .Where(o => o.CustomerPhone == _context.Customers.Find(customerId).Phone)
                .OrderByDescending(o => o.CreatedAt)
                // Select ra nh?ng th�ng tin c?n thi?t cho m�n h�nh L?ch s?
                .Select(o => new {
                    o.OrderID, o.OrderCode, o.CreatedAt, o.Total, o.Status, o.PaymentMethod, Items = o.Items.Select(i => new { i.OrderItemID, i.DishID, i.DishName, i.UnitPrice, i.Quantity })
                })
                .ToListAsync();

            return Ok(orders);
        }

        // ========================================================
        // 2. L?Y S? �?A CH? GIAO H�NG (ADDRESS BOOK)
        // ========================================================
        [HttpGet("{customerId}/addresses")]
        public async Task<IActionResult> GetAddresses(int customerId)
        {
            // L?y danh s�ch d?a ch? d?a v�o CustomerID
            var addresses = await _context.CustomerAddresses
                .Where(a => a.CustomerID == customerId)
                .ToListAsync();

            return Ok(addresses);
        }

        // ========================================================
        // 3. TH�M �?A CH? GIAO H�NG M?I
        // ========================================================
        [HttpPost("addresses")]
        public async Task<IActionResult> AddAddress([FromBody] CustomerAddress req)
        {
            _context.CustomerAddresses.Add(req);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Th�m d?a ch? m?i th�nh c�ng!", data = req });
        }


        // ========================================================
        // 4. Cáº¬P NHáº¬T Äá»ŠA CHá»ˆ GIAO HÃ€NG
        // ========================================================
        [HttpPut("addresses/{addressId}")]
        public async Task<IActionResult> UpdateAddress(int addressId, [FromBody] Models.CustomerAddress req)
        {
            var address = await _context.CustomerAddresses.FindAsync(addressId);
            if (address == null)
                return NotFound(new { ok = false, message = "KhÃ´ng tÃ¬m tháº¥y Ä‘á»‹a chá»‰ giao hÃ ng." });

            address.Label = req.Label;
            address.City = req.City;
            address.Ward = req.Ward;
            address.Street = req.Street;
            address.HouseNumber = req.HouseNumber;
            address.BuildingName = req.BuildingName;
            address.FloorLevel = req.FloorLevel;
            address.RoomOrCompany = req.RoomOrCompany;
            address.DeliveryInstructions = req.DeliveryInstructions;
            address.IsDefault = req.IsDefault;

            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Cáº­p nháº­t Ä‘á»‹a chá»‰ thÃ nh cÃ´ng!", data = address });
        }

        // ========================================================
        // 5. XÃ“A Äá»ŠA CHá»ˆ GIAO HÃ€NG
        // ========================================================
        [HttpDelete("addresses/{addressId}")]
        public async Task<IActionResult> DeleteAddress(int addressId)
        {
            var address = await _context.CustomerAddresses.FindAsync(addressId);
            if (address == null)
                return NotFound(new { ok = false, message = "KhÃ´ng tÃ¬m tháº¥y Ä‘á»‹a chá»‰ giao hÃ ng." });

            _context.CustomerAddresses.Remove(address);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "XÃ³a Ä‘á»‹a chá»‰ thÃ nh cÃ´ng!" });
        }
    }
}

