using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class DishService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;
        private readonly IHttpContextAccessor _http;

        public DishService(
            ApplicationDbContext context,
            IWebHostEnvironment env,
            IHttpContextAccessor http)
        {
            _context = context;
            _env = env;
            _http = http;
        }
        private string BuildImageUrl(string imagePath)
        {
            if (string.IsNullOrEmpty(imagePath)) return string.Empty;
            var req = _http.HttpContext?.Request;
            if (imagePath.StartsWith("http") || imagePath.StartsWith("/images/")) return imagePath;
            if (req == null) return imagePath;

            var cleanPath = imagePath;
            if (cleanPath.StartsWith("/uploads/")) cleanPath = cleanPath.Substring(9);
            else if (cleanPath.StartsWith("uploads/")) cleanPath = cleanPath.Substring(8);

            return $"{req.Scheme}://{req.Host}/uploads/{cleanPath}";
        }

        private async Task<string> SaveImageAsync(IFormFile image)
        {
            var uploadFolder = Path.Combine(_env.WebRootPath, "uploads");
            Directory.CreateDirectory(uploadFolder);
            var ext = Path.GetExtension(image.FileName).ToLower();
            var fileName = $"{Path.GetFileNameWithoutExtension(image.FileName)}" +
                           $"_{Guid.NewGuid().ToString("N")[..8]}{ext}";
            var filePath = Path.Combine(uploadFolder, fileName);
            using var stream = new FileStream(filePath, FileMode.Create);
            await image.CopyToAsync(stream);
            return fileName;
        }

        private void DeleteImageFile(string imagePath)
        {
            if (string.IsNullOrEmpty(imagePath)) return;
            var filePath = Path.Combine(_env.WebRootPath, "uploads", imagePath);
            if (File.Exists(filePath)) File.Delete(filePath);
        }

        private ServiceResult? ValidateImage(IFormFile image)
        {
            var allowedExt = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            var ext = Path.GetExtension(image.FileName).ToLower();
            if (!allowedExt.Contains(ext))
                return new ServiceResult { Success = false, Message = "Ch? ch?p nh?n ?nh .jpg .jpeg .png .webp" };
            if (image.Length > 5 * 1024 * 1024)
                return new ServiceResult { Success = false, Message = "?nh không du?c vu?t quá 5MB." };
            return null;
        }

        public List<DishDto> GetAllDishes()
        {
            return _context.Dishes
                .Where(d => d.IsAvailable)
                .Join(_context.Categories,
                      d => d.CategoryID,
                      c => c.CategoryID,
                      (d, c) => new { d, c })
                .AsEnumerable()                     
                .Select(x => new DishDto
                {
                    DishID = x.d.DishID,
                    DishName = x.d.DishName,
                    Price = x.d.Price,
                    ImageUrl = BuildImageUrl(x.d.ImagePath),
                    Description = x.d.Description,
                    CategoryName = x.c.CategoryName,
                    IsAvailable = x.d.IsAvailable,
                })
                .ToList();
        }

        public async Task<ServiceResult> AddDishAsync(CreateDishRequest req)
        {
            if (!await _context.Categories.AnyAsync(c => c.CategoryID == req.CategoryID))
                return new ServiceResult { Success = false, Message = "CategoryID không h?p l?." };

            if (req.Price <= 0)
                return new ServiceResult { Success = false, Message = "Giá ph?i l?n hon 0." };

            string imagePath = string.Empty;
            if (req.Image != null)
            {
                var imgError = ValidateImage(req.Image);
                if (imgError != null) return imgError;
                imagePath = await SaveImageAsync(req.Image);
            }

            var newDish = new Dish
            {
                DishName = req.DishName,
                Price = req.Price,
                ImagePath = imagePath,
                Description = req.Description,
                CategoryID = req.CategoryID,
                IsAvailable = true,
            };
            _context.Dishes.Add(newDish);
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = $"Ðã thêm món '{req.DishName}' thành công.", Data = newDish };
        }

        public async Task<ServiceResult> UpdateDishAsync(int dishId, UpdateDishRequest req)
        {
            var dish = await _context.Dishes.FindAsync(dishId);
            if (dish == null)
                return new ServiceResult { Success = false, Message = "Không tìm th?y món an." };

            if (!await _context.Categories.AnyAsync(c => c.CategoryID == req.CategoryID))
                return new ServiceResult { Success = false, Message = "CategoryID không h?p l?." };

            if (req.Price <= 0)
                return new ServiceResult { Success = false, Message = "Giá ph?i l?n hon 0." };

            if (req.Image != null)
            {
                var imgError = ValidateImage(req.Image);
                if (imgError != null) return imgError;
                DeleteImageFile(dish.ImagePath);
                dish.ImagePath = await SaveImageAsync(req.Image);
            }

            dish.DishName = req.DishName;
            dish.Price = req.Price;
            dish.Description = req.Description;
            dish.CategoryID = req.CategoryID;
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "C?p nh?t món an thành công.", Data = dish };
        }

        public async Task<ServiceResult> DeleteDishAsync(int dishId)
        {
            var dish = await _context.Dishes
                .FirstOrDefaultAsync(d => d.DishID == dishId && d.IsAvailable);
            if (dish == null)
                return new ServiceResult { Success = false, Message = "Không tìm th?y món an ho?c dã b? ?n." };

            dish.IsAvailable = false;
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = $"Ðã ?n món '{dish.DishName}' kh?i th?c don." };
        }

        public List<DishDto> SearchDishes(SearchDishRequest req)
        {
            IQueryable<Dish> query = _context.Dishes.Where(d => d.IsAvailable);

            if (!string.IsNullOrWhiteSpace(req.Keyword))
            {
                var kw = req.Keyword.Trim().ToLower();
                query = query.Where(d => d.DishName.ToLower().Contains(kw));
            }
            if (req.MinPrice.HasValue)
                query = query.Where(d => d.Price >= req.MinPrice.Value);
            if (req.MaxPrice.HasValue)
                query = query.Where(d => d.Price <= req.MaxPrice.Value);
            if (req.CategoryID.HasValue)
                query = query.Where(d => d.CategoryID == req.CategoryID.Value);

            return query
                .Join(_context.Categories,
                      d => d.CategoryID,
                      c => c.CategoryID,
                      (d, c) => new { d, c })
                .AsEnumerable()                      
                .Select(x => new DishDto
                {
                    DishID = x.d.DishID,
                    DishName = x.d.DishName,
                    Price = x.d.Price,
                    ImageUrl = BuildImageUrl(x.d.ImagePath),
                    Description = x.d.Description,
                    CategoryName = x.c.CategoryName,
                    IsAvailable = x.d.IsAvailable,
                })
                .OrderBy(d => d.Price)
                .ToList();
        }

        public List<Category> GetCategories() => _context.Categories.ToList();
    }
}

