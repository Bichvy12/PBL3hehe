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
                return NotFound(new { Message = "Kh?ng t?m th?y danh m?c." });
            return Ok(category);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CategoryRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.CategoryName))
                return BadRequest(new { Message = "T?n danh m?c kh?ng du?c d? tr?ng." });

            bool exists = await _context.Categories
                .AnyAsync(c => c.CategoryName.ToLower() == req.CategoryName.Trim().ToLower());
            if (exists)
                return BadRequest(new { Message = $"Danh m?c '{req.CategoryName}' d? t?n t?i." });

            var newCategory = new Category
            {
                CategoryName = req.CategoryName.Trim()
            };
            _context.Categories.Add(newCategory);
            await _context.SaveChangesAsync();

            return Ok(new { Message = $"?? th?m danh m?c '{newCategory.CategoryName}'.", Data = newCategory });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CategoryRequest req)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { Message = "Kh?ng t?m th?y danh m?c." });

            if (string.IsNullOrWhiteSpace(req.CategoryName))
                return BadRequest(new { Message = "T?n danh m?c kh?ng du?c d? tr?ng." });

            category.CategoryName = req.CategoryName.Trim();
            await _context.SaveChangesAsync();

            return Ok(new { Message = "C?p nh?t th?nh c?ng.", Data = category });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { Message = "Kh?ng t?m th?y danh m?c." });
            bool hasDishs = await _context.Dishes
                .AnyAsync(d => d.CategoryID == id && d.IsAvailable);
            if (hasDishs)
                return BadRequest(new { Message = "Kh?ng th? x?a ? danh m?c n?y dang c? m?n an." });

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return Ok(new { Message = $"?? x?a danh m?c '{category.CategoryName}'." });
        }
    }
    public class CategoryRequest
    {
        public string CategoryName { get; set; } = string.Empty;
    }
}
