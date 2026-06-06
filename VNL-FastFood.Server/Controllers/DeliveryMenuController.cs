using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/delivery/menu")] // Đường dẫn API sẽ là: /api/delivery/menu/...
    [AllowAnonymous]
    public class DeliveryMenuController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DeliveryMenuController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. API Lấy danh sách Danh mục
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories.ToListAsync();

            // Biến hình Category -> DeliveryCategoryDto
            var result = categories.Select(c => new DeliveryCategoryDto
            {
                Id = $"cat-{c.CategoryID}",
                Key = c.CategoryName.ToLower().Replace(" ", "-"), // VD: "Gà rán" -> "gà-rán"
                Name = c.CategoryName,
                Description = $"Các món {c.CategoryName} hấp dẫn",
                SortOrder = c.CategoryID
            }).ToList();

            return Ok(result);
        }

        // 2. API Lấy danh sách Món ăn
        [HttpGet("products")]
        public async Task<IActionResult> GetProducts()
        {
            // Kết hợp bảng Dishes và Categories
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

        // 3. API Lấy danh sách Món ăn nổi bật (Bán chạy trong 7 ngày qua, fallback nếu không đủ)
        [HttpGet("featured")]
        public async Task<IActionResult> GetFeaturedProducts()
        {
            var sevenDaysAgo = DateTime.Today.AddDays(-7);

            // 1. Tìm 4 món bán chạy nhất trong 7 ngày qua (chỉ tính các đơn hàng đã hoàn thành)
            var bestSellers = await _context.OrderItems
                .Where(oi => oi.Order.Status == "completed" && oi.Order.PaidAt >= sevenDaysAgo)
                .GroupBy(oi => oi.DishID)
                .Select(g => new
                {
                    DishID = g.Key,
                    QuantitySold = g.Sum(oi => oi.Quantity)
                })
                .OrderByDescending(x => x.QuantitySold)
                .Take(4)
                .ToListAsync();

            var featuredDishIds = bestSellers.Select(x => x.DishID).ToList();

            // 2. Query thông tin chi tiết các món bán chạy từ DB (chỉ lấy các món khả dụng)
            var dishes = await (from d in _context.Dishes
                                join c in _context.Categories on d.CategoryID equals c.CategoryID
                                where d.IsAvailable == true && featuredDishIds.Contains(d.DishID)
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

            // Sắp xếp lại danh sách dishes theo thứ tự bán chạy
            var orderedDishes = featuredDishIds
                .Select(id => dishes.FirstOrDefault(d => d.Id == $"dm-{id}"))
                .Where(d => d != null)
                .Select(d => d!)
                .ToList();

            // 3. Fallback: Nếu không đủ 4 món, lấy thêm các món khả dụng khác để điền vào cho đủ 4 món
            if (orderedDishes.Count < 4)
            {
                var existingIds = orderedDishes.Select(d => int.Parse(d.Id.Replace("dm-", ""))).ToList();
                var remainingCount = 4 - orderedDishes.Count;

                var fallbackDishes = await (from d in _context.Dishes
                                            join c in _context.Categories on d.CategoryID equals c.CategoryID
                                            where d.IsAvailable == true && !existingIds.Contains(d.DishID)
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
                                            })
                                            .Take(remainingCount)
                                            .ToListAsync();

                orderedDishes.AddRange(fallbackDishes);
            }

            return Ok(orderedDishes);
        }
    }
}
