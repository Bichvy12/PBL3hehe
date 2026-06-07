using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Staff)]
    public class CategoryController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CategoryController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _context.Categories.ToListAsync();
            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { Message = "Không tìm thấy danh mục." });
            return Ok(category);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CategoryRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.CategoryName))
                return BadRequest(new { Message = "Tên danh mục không được để trống." });

            bool exists = await _context.Categories
                .AnyAsync(c => c.CategoryName.ToLower() == req.CategoryName.Trim().ToLower());
            if (exists)
                return BadRequest(new { Message = $"Danh mục '{req.CategoryName}' đã tồn tại." });

            var newCategory = new Category
            {
                CategoryName = req.CategoryName.Trim()
            };
            _context.Categories.Add(newCategory);
            await _context.SaveChangesAsync();

            return Ok(new { Success = true, Message = $"Đã thêm danh mục '{newCategory.CategoryName}'.", Data = newCategory });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CategoryRequest req)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { Message = "Không tìm thấy danh mục." });

            if (string.IsNullOrWhiteSpace(req.CategoryName))
                return BadRequest(new { Message = "Tên danh mục không được để trống." });

            string oldName = category.CategoryName;
            string newName = req.CategoryName.Trim();

            category.CategoryName = newName;

            // Also update any MasterMenuItems that have this category string
            var itemsToUpdate = await _context.MasterMenuItems
                .Where(m => m.Category == oldName)
                .ToListAsync();

            foreach (var item in itemsToUpdate)
            {
                item.Category = newName;
                item.IsSynced = false; // Need to sync again
            }

            await _context.SaveChangesAsync();

            return Ok(new { Success = true, Message = "Cập nhật thành công.", Data = category });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { Message = "Không tìm thấy danh mục." });
            bool hasDishs = await _context.Dishes
                .AnyAsync(d => d.CategoryID == id && d.IsAvailable);
            if (hasDishs)
                return BadRequest(new { Message = "Không thể xóa vì danh mục này đang có món ăn." });

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return Ok(new { Success = true, Message = $"Đã xóa danh mục '{category.CategoryName}'." });
        }
    }
    public class CategoryRequest
    {
        public string CategoryName { get; set; } = string.Empty;
    }
}
