using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading.Tasks;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Staff)]
    public class StoreController : ControllerBase
    {
        private readonly VNL_FastFood.Server.Data.ApplicationDbContext _context;
        public StoreController(VNL_FastFood.Server.Data.ApplicationDbContext context) => _context = context;

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => Ok(await _context.Stores.ToListAsync());

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] StoreRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.StoreID) || string.IsNullOrWhiteSpace(req.StoreName))
                return BadRequest(new { Message = "StoreID và StoreName không được để trống." });

            if (await _context.Stores.AnyAsync(s => s.StoreID == req.StoreID))
                return BadRequest(new { Message = $"StoreID '{req.StoreID}' đã tồn tại." });

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var store = new VNL_FastFood.Server.Models.Store
                {
                    StoreID = req.StoreID.Trim().ToUpper(),
                    StoreName = req.StoreName.Trim(),
                    Address = req.Address.Trim()
                };
                _context.Stores.Add(store);

                // Ánh xạ 1-1: Tự động đồng bộ tạo Branch tương ứng
                if (!await _context.Branches.AnyAsync(b => b.BranchID == store.StoreID))
                {
                    _context.Branches.Add(new VNL_FastFood.Server.Models.Branch
                    {
                        BranchID = store.StoreID,
                        Code = "CN_" + store.StoreID,
                        Name = store.StoreName,
                        Address = store.Address,
                        City = "Chưa xác định",
                        Phone = "Chưa xác định",
                        Status = "active",
                        OpeningDate = DateTime.Now
                    });
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { Message = "Đã thêm chi nhánh và tự động đồng bộ sang bảng Branches.", Data = store });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { Message = "Lỗi hệ thống: " + ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var store = await _context.Stores.FindAsync(id);
            if (store == null)
                return NotFound(new { Message = "Không tìm thấy chi nhánh." });

            if (await _context.Users.AnyAsync(u => u.StoreID == id))
                return BadRequest(new { Message = "Không thể xóa — đang có nhân viên thuộc chi nhánh này." });

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                _context.Stores.Remove(store);

                // Ánh xạ 1-1: Tự động đồng bộ xóa Branch tương ứng
                var branch = await _context.Branches.FindAsync(id);
                if (branch != null)
                {
                    _context.Branches.Remove(branch);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { Message = "Đã xóa chi nhánh và đồng bộ xóa ở bảng Branches." });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { Message = "Lỗi hệ thống: " + ex.Message });
            }
        }
    }

    public class StoreRequest
    {
        public string StoreID { get; set; } = string.Empty; 
        public string StoreName { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
    }
}
