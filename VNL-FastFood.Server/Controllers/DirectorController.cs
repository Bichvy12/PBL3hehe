using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/director")]
    [Authorize(Policy = AuthPolicies.Director)]
    public class DirectorController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DirectorController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ========================================================
        // 1. QU?N L? M?N AN T?NG (MASTER MENU CRUD)
        // ========================================================
        [HttpPost("menu")]
        public async Task<IActionResult> AddMenuItem([FromBody] Dish req)
        {
            _context.Dishes.Add(req);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Thêm món ăn thành công!", data = req });
        }

        [HttpPut("menu/{id}")]
        public async Task<IActionResult> UpdateMenuItem(int id, [FromBody] Dish req)
        {
            var dish = await _context.Dishes.FindAsync(id);
            if (dish == null) return NotFound(new { ok = false, message = "Không tìm thấy món ăn!" });

            dish.DishName = req.DishName;
            dish.Price = req.Price;
            dish.Description = req.Description;
            dish.ImagePath = req.ImagePath;
            dish.IsAvailable = req.IsAvailable;
            dish.CategoryID = req.CategoryID;

            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Cập nhật món ăn thành công!" });
        }

        [HttpDelete("menu/{id}")]
        public async Task<IActionResult> DeleteMenuItem(int id)
        {
            var dish = await _context.Dishes.FindAsync(id);
            if (dish == null) return NotFound(new { ok = false, message = "Không tìm thấy món ăn!" });

            _context.Dishes.Remove(dish);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Đã xóa món ăn khỏi hệ thống!" });
        }

        // ========================================================
        // 2. QU?N L? CHI NH?NH (BRANCHES)
        // ========================================================
        [HttpGet("branches")]
        public async Task<IActionResult> GetBranches()
        {
            var branches = await _context.Stores.ToListAsync();
            return Ok(branches);
        }

        [HttpPost("branches")]
        public async Task<IActionResult> AddBranch([FromBody] Store req)
        {
            // Ki?m tra tr?ng m? chi nh?nh
            if (await _context.Stores.AnyAsync(s => s.StoreID == req.StoreID))
                return BadRequest(new { ok = false, message = "Mã chi nhánh đã tồn tại!" });

            _context.Stores.Add(req);
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Thêm chi nhánh mới thành công!" });
        }
    }
}
