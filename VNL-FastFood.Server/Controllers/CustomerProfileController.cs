using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;
using System;
using System.Linq;
using System.Threading.Tasks;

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
        // 1. LẤY LỊCH SỬ ĐƠN HÀNG CỦA KHÁCH (ORDER HISTORY)
        // ========================================================
        [HttpGet("{customerId}/orders")]
        public async Task<IActionResult> GetOrderHistory(int customerId)
        {
            var customer = await _context.Customers.FindAsync(customerId);
            if (customer == null)
                return NotFound(new { ok = false, message = "Không tìm thấy khách hàng." });

            var orders = await _context.Orders
                .Where(o => o.CustomerPhone == customer.Phone)
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => new {
                    o.OrderID,
                    o.OrderCode,
                    o.CreatedAt,
                    o.Total,
                    o.Status,
                    o.PaymentMethod,
                    o.StoreID,
                    Items = o.Items.Select(i => new { i.OrderItemID, i.DishID, i.DishName, i.UnitPrice, i.Quantity })
                })
                .ToListAsync();

            return Ok(orders);
        }

        // ========================================================
        // 2. LẤY SỐ ĐỊA CHỈ GIAO HÀNG (ADDRESS BOOK)
        // ========================================================
        [HttpGet("{customerId}/addresses")]
        public async Task<IActionResult> GetAddresses(int customerId)
        {
            var addresses = await _context.CustomerAddresses
                .Where(a => a.CustomerID == customerId)
                .ToListAsync();

            return Ok(addresses);
        }

        // ========================================================
        // 3. THÊM ĐỊA CHỈ GIAO HÀNG MỚI
        // ========================================================
        [HttpPost("addresses")]
        public async Task<IActionResult> AddAddress([FromBody] CustomerAddress req)
        {
            _context.CustomerAddresses.Add(req);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Thêm địa chỉ mới thành công!", data = req });
        }

        // ========================================================
        // 4. CẬP NHẬT ĐỊA CHỈ GIAO HÀNG
        // ========================================================
        [HttpPut("addresses/{addressId}")]
        public async Task<IActionResult> UpdateAddress(int addressId, [FromBody] CustomerAddress req)
        {
            var address = await _context.CustomerAddresses.FindAsync(addressId);
            if (address == null)
                return NotFound(new { ok = false, message = "Không tìm thấy địa chỉ giao hàng." });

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
            return Ok(new { ok = true, message = "Cập nhật địa chỉ thành công!", data = address });
        }

        // ========================================================
        // 5. XÓA ĐỊA CHỈ GIAO HÀNG
        // ========================================================
        [HttpDelete("addresses/{addressId}")]
        public async Task<IActionResult> DeleteAddress(int addressId)
        {
            var address = await _context.CustomerAddresses.FindAsync(addressId);
            if (address == null)
                return NotFound(new { ok = false, message = "Không tìm thấy địa chỉ giao hàng." });

            _context.CustomerAddresses.Remove(address);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Xóa địa chỉ thành công!" });
        }

        // ========================================================
        // 6. GỬI PHẢN HỒI (SUBMIT FEEDBACK)
        // ========================================================
        [HttpPost("feedbacks")]
        public async Task<IActionResult> SubmitFeedback([FromBody] SubmitFeedbackRequest req)
        {
            var feedback = new CustomerFeedback
            {
                BranchID = req.BranchID,
                CustomerName = req.CustomerName,
                Rating = req.Rating,
                Content = req.Content,
                Status = "new",
                CreatedAt = DateTime.Now
            };

            _context.CustomerFeedbacks.Add(feedback);
            await _context.SaveChangesAsync();

            return Ok(new { ok = true, message = "Gửi phản hồi thành công!", data = feedback });
        }
    }

    public class SubmitFeedbackRequest
    {
        public string BranchID { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}
