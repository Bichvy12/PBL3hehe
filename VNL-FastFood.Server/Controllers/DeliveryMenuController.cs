using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/delivery/menu")] // ùu?ng d?n API s? lù: /api/delivery/menu/...
    [AllowAnonymous]
    public class DeliveryMenuController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DeliveryMenuController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. API L?y danh sùch Danh m?c
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories.ToListAsync();

            // Bi?n hùnh Category -> DeliveryCategoryDto
            var result = categories.Select(c => new DeliveryCategoryDto
            {
                Id = $"cat-{c.CategoryID}",
                Key = c.CategoryName.ToLower().Replace(" ", "-"), // VD: "Gù rùn" -> "gù-rùn"
                Name = c.CategoryName,
                Description = $"Cùc mùn {c.CategoryName} h?p d?n",
                SortOrder = c.CategoryID
            }).ToList();

            return Ok(result);
        }

        // 2. API L?y danh sùch Mùn an
        [HttpGet("products")]
        public async Task<IActionResult> GetProducts()
        {
            // K?t h?p b?ng Dishes vù Categories
            var query = await (from d in _context.Dishes
                               join c in _context.Categories on d.CategoryID equals c.CategoryID
                               where d.IsAvailable == true
                               select new DeliveryMenuItemDto
                               {
                                   Id = $"dm-{d.DishID}",
                                   Sku = $"VNL-{d.DishID.ToString().PadLeft(4, '0')}",
                                   Name = d.DishName,
                                   CategoryKey = c.CategoryName.ToLower().Replace(" ", "-"),
                                   Description = d.Description,
                                   BasePrice = d.Price,
                                   Image = string.IsNullOrEmpty(d.ImagePath) ? "/images/placeholder.png" : d.ImagePath,
                                   Available = d.IsAvailable
                               }).ToListAsync();

            return Ok(query);
        }
    }
}
