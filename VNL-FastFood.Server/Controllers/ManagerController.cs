using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;
using VNL_FastFood.Server.Services;
using VNL_FastFood.Server.DTOs;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/manager")]
    [Authorize(Policy = AuthPolicies.Manager)]
    public class ManagerController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordHasherService _passwordHasher;
        private readonly EmployeeService _employeeService;
        private readonly SupplyService _supplyService;

        public ManagerController(
            ApplicationDbContext context,
            PasswordHasherService passwordHasher,
            EmployeeService employeeService,
            SupplyService supplyService)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _employeeService = employeeService;
            _supplyService = supplyService;
        }

        private string GetBranchId()
        {
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value ?? "";
            if (role == "OPERATIONS_DIRECTOR")
            {
                if (Request.Headers.TryGetValue("X-Branch-Id", out var customBranchId) && !string.IsNullOrEmpty(customBranchId))
                {
                    return customBranchId.ToString();
                }
            }
            return User.FindFirst("branchId")?.Value ?? "";
        }

        // ========================================================
        // 1. DANH SACH NHAN VIEN THEO CHI NHANH
        // ========================================================
        [HttpGet("employees/{storeId}")]
        public IActionResult GetEmployeesByStore(string storeId)
        {
            var employees = _employeeService.GetEmployeesByStore(storeId);
            return Ok(employees);
        }

        // ========================================================
        // 2. THEM NHAN VIEN MOI
        // ========================================================
        [HttpPost("employees")]
        public async Task<IActionResult> AddEmployee([FromBody] AddEmployeeRequest req)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                if (string.IsNullOrEmpty(req.PhoneNumber) || req.PhoneNumber.Length != 10 || !req.PhoneNumber.All(char.IsDigit))
                    return BadRequest(new { ok = false, message = "Số điện thoại phải chứa đúng 10 chữ số." });

                if (await _context.Users.AnyAsync(u => u.PhoneNumber == req.PhoneNumber))
                    return BadRequest(new { ok = false, message = "So dien thoai nay da duoc su dung!" });

                var newUser = new User
                {
                    PhoneNumber = req.PhoneNumber,
                    FullName = req.FullName,
                    BirthDate = req.BirthDate,
                    Address = req.Address,
                    RoleID = req.RoleID,
                    StoreID = req.StoreID
                };
                _context.Users.Add(newUser);
                await _context.SaveChangesAsync();

                var newAccount = new Account
                {
                    Username = req.Username,
                    Password = _passwordHasher.Hash(req.Password),
                    UserPhone = req.PhoneNumber,
                    IsActive = true
                };
                _context.Accounts.Add(newAccount);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return Ok(new { ok = true, message = "Them nhan vien va tao tai khoan thanh cong!" });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { ok = false, message = "Loi he thong: " + ex.Message });
            }
        }

        // ========================================================
        // 3. TON KHO CHI NHANH (BranchInventory)
        // ========================================================

        /// <summary>Lay danh sach ton kho chi nhanh hien tai</summary>
        [HttpGet("inventory")]
        public async Task<IActionResult> GetBranchInventory()
        {
            var branchId = GetBranchId();

            // Lấy tất cả nguyên liệu đang hoạt động
            var activeIngredients = await _context.Ingredients
                .Where(i => i.Status == "active")
                .ToListAsync();

            // Lấy tồn kho thực tế của chi nhánh hiện tại
            var branchInventories = await _context.BranchInventories
                .Where(bi => bi.BranchID == branchId)
                .ToListAsync();

            var items = activeIngredients
                .Select(ing =>
                {
                    var inv = branchInventories.FirstOrDefault(bi => bi.IngredientID == ing.IngredientID);
                    return new
                    {
                        ingredientId = ing.IngredientID,
                        id = inv?.BranchInventoryID ?? 0,
                        branchId = branchId,
                        name = ing.Name,
                        unit = ing.Unit,
                        currentStock = inv?.Quantity ?? 0m,
                        quantity = inv?.Quantity ?? 0m,
                        minStock = ing.MinStockLevel,
                        warningThreshold = ing.MinStockLevel,
                        updatedAt = inv?.UpdatedAt ?? ing.CreatedAt
                    };
                })
                .OrderBy(item => item.name)
                .ToList();

            return Ok(items);
        }

        /// <summary>Cap nhat so luong ton kho thu cong</summary>
        [HttpPut("inventory/{ingredientId}")]
        public async Task<IActionResult> UpdateBranchInventory(int ingredientId, [FromBody] UpdateBranchInventoryRequest req)
        {
            var branchId = GetBranchId();

            var inv = await _context.BranchInventories
                .FirstOrDefaultAsync(bi => bi.BranchID == branchId && bi.IngredientID == ingredientId);

            if (inv == null)
            {
                inv = new BranchInventory
                {
                    BranchID = branchId,
                    IngredientID = ingredientId,
                    Quantity = req.CurrentStock,
                    UpdatedAt = DateTime.Now
                };
                _context.BranchInventories.Add(inv);
            }
            else
            {
                inv.Quantity = req.CurrentStock;
                inv.UpdatedAt = DateTime.Now;
            }

            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Cap nhat ton kho thanh cong!" });
        }

        // ========================================================
        // 4. YEU CAU NHAP HANG (qua SupplyService)
        // ========================================================

        /// <summary>Lay danh sach yeu cau nhap hang cua chi nhanh</summary>
        [HttpGet("import-requests")]
        public async Task<IActionResult> GetBranchImportRequests()
        {
            var branchId = GetBranchId();

            var requests = await _context.ImportRequests
                .Where(r => r.BranchID == branchId)
                .OrderByDescending(r => r.RequestedAt)
                .Select(r => new
                {
                    importRequestId = r.ImportRequestID,
                    id = r.ImportRequestID,
                    branchId = r.BranchID,
                    ingredientId = r.IngredientID,
                    ingredientName = r.IngredientName,
                    unit = r.Unit,
                    quantity = r.Quantity,
                    reason = r.Reason,
                    priority = r.Priority,
                    status = r.Status,
                    approvedBy = r.ApprovedBy,
                    createdAt = r.RequestedAt,
                    processedAt = r.ProcessedAt
                })
                .ToListAsync();

            return Ok(requests);
        }

        /// <summary>Tao yeu cau nhap hang moi</summary>
        [HttpPost("import-requests")]
        public async Task<IActionResult> CreateBranchImportRequest([FromBody] CreateBranchImportRequest req)
        {
            var branchId = GetBranchId();
            var branch = await _context.Branches.FindAsync(branchId);
            var ingredient = await _context.Ingredients.FindAsync(req.IngredientId);

            var dto = new CreateImportRequestRequest
            {
                BranchID = branchId,
                IngredientID = req.IngredientId,
                Quantity = req.Quantity,
                Reason = req.Note ?? "",
                Priority = "normal"
            };

            var result = await _supplyService.CreateImportRequestAsync(dto);

            // Bo sung thong tin ten chi nhanh/nguyen lieu neu can
            if (result.Success && result.Data is ImportRequest created)
            {
                created.BranchName = branch?.Name ?? branchId;
                created.IngredientName = ingredient?.Name ?? "";
                created.Unit = ingredient?.Unit ?? "";
                await _context.SaveChangesAsync();
            }

            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Tao hang loat yeu cau nhap hang</summary>
        [HttpPost("import-requests/batch")]
        public async Task<IActionResult> CreateBranchImportRequestsBatch([FromBody] List<CreateBranchImportRequest> requests)
        {
            if (requests == null || !requests.Any())
            {
                return BadRequest(new { success = false, message = "Danh sách yêu cầu rỗng." });
            }

            var branchId = GetBranchId();
            var branch = await _context.Branches.FindAsync(branchId);
            var successCount = 0;

            foreach (var req in requests)
            {
                var ingredient = await _context.Ingredients.FindAsync(req.IngredientId);
                if (ingredient == null) continue;

                var dto = new CreateImportRequestRequest
                {
                    BranchID = branchId,
                    IngredientID = req.IngredientId,
                    Quantity = req.Quantity,
                    Reason = req.Note ?? "",
                    Priority = "normal"
                };

                var result = await _supplyService.CreateImportRequestAsync(dto);
                if (result.Success && result.Data is ImportRequest created)
                {
                    created.BranchName = branch?.Name ?? branchId;
                    created.IngredientName = ingredient.Name;
                    created.Unit = ingredient.Unit;
                    await _context.SaveChangesAsync();
                    successCount++;
                }
            }

            return Ok(new { success = true, message = $"Đã tạo thành công {successCount}/{requests.Count} yêu cầu nhập hàng." });
        }

        /// <summary>Xac nhan da nhan hang thuc te -> tang ton kho</summary>
        [HttpPost("import-requests/{id}/receive")]
        public async Task<IActionResult> ConfirmReceipt(int id)
        {
            var result = await _supplyService.ConfirmReceiptAsync(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ========================================================
        // 5. QUAN LY DON HANG
        // ========================================================

        [HttpGet("orders")]
        public async Task<IActionResult> GetOrders()
        {
            var branchId = GetBranchId();

            // Lấy tất cả số điện thoại nhân viên thuộc chi nhánh để dự phòng nếu StoreID null
            var branchUserPhones = await _context.Users
                .Where(u => u.StoreID == branchId)
                .Select(u => u.PhoneNumber)
                .ToListAsync();

            var orders = await _context.Orders
                .Where(o => o.StoreID == branchId || (string.IsNullOrEmpty(o.StoreID) && branchUserPhones.Contains(o.CashierPhone)))
                .Include(o => o.Items)
                .OrderByDescending(o => o.PaidAt ?? o.CreatedAt)
                .ToListAsync();

            // Lấy tên của cashier nếu có
            var cashierPhones = orders.Select(o => o.CashierPhone).Where(p => !string.IsNullOrEmpty(p)).Distinct().ToList();
            var cashiers = await _context.Users
                .Where(u => cashierPhones.Contains(u.PhoneNumber))
                .ToDictionaryAsync(u => u.PhoneNumber, u => u.FullName);

            var result = orders.Select(o => new ManagerOrderResponseDto
            {
                OrderID = o.OrderID,
                StoreID = o.StoreID ?? "",
                OrderCode = o.OrderCode,
                CustomerName = o.CustomerName ?? "Khách lẻ",
                OrderType = o.OrderType,
                Status = o.Status,
                HandledBy = o.CashierPhone != null && cashiers.TryGetValue(o.CashierPhone, out var name) ? name : "Hệ thống",
                Subtotal = o.Subtotal,
                Discount = o.LoyaltyDiscount + o.PromotionDiscount,
                Total = o.Total,
                Note = o.Note,
                CreatedAt = o.PaidAt ?? o.CreatedAt,
                Items = o.Items.Select(i => new ManagerOrderItemDto
                {
                    Name = i.DishName,
                    Quantity = i.Quantity,
                    Price = i.UnitPrice
                }).ToList()
            }).ToList();

            return Ok(result);
        }

        [HttpPut("orders/{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateManagerOrderStatusRequest req)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null)
                return NotFound(new { ok = false, message = "Không tìm thấy đơn hàng." });

            order.Status = req.Status;
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Cập nhật trạng thái đơn hàng thành công!" });
        }

        // ========================================================
        // 6. THUC DON CHI NHANH (BranchMenu)
        // ========================================================

        [HttpGet("branch-menu")]
        public async Task<IActionResult> GetBranchMenu()
        {
            var branchId = GetBranchId();

            // Lấy tất cả MasterMenuItems
            var masterItems = await _context.MasterMenuItems.ToListAsync();
            
            // Lấy tất cả Dishes trong hệ thống để tra cứu trạng thái khả dụng tại cửa hàng
            var dishes = await _context.Dishes.ToListAsync();

            var result = new List<ManagerBranchMenuDto>();

            foreach (var master in masterItems)
            {
                // Tìm Dish tương ứng
                var dish = dishes.FirstOrDefault(d => d.DishName.Equals(master.Name, StringComparison.OrdinalIgnoreCase));
                
                result.Add(new ManagerBranchMenuDto
                {
                    MasterMenuItemId = master.MasterMenuItemID,
                    DishId = dish?.DishID ?? 0,
                    DishName = master.Name,
                    Price = master.BasePrice,
                    CategoryName = master.Category,
                    Image = master.Image,
                    IsActiveGlobal = master.Status == "active",
                    IsActiveAtBranch = dish?.IsAvailable ?? false
                });
            }

            return Ok(result);
        }

        [HttpPut("branch-menu/{masterMenuItemId}/toggle")]
        public async Task<IActionResult> ToggleBranchMenuItem(int masterMenuItemId)
        {
            var masterItem = await _context.MasterMenuItems.FindAsync(masterMenuItemId);
            if (masterItem == null)
                return NotFound(new { ok = false, message = "Không tìm thấy món ăn trong thực đơn tổng." });

            // Tìm Dish có cùng tên để toggle availability
            var dish = await _context.Dishes
                .FirstOrDefaultAsync(d => d.DishName == masterItem.Name);

            if (dish == null)
            {
                // Tạo mới nếu chưa tồn tại
                var category = await _context.Categories
                    .FirstOrDefaultAsync(c => c.CategoryName == masterItem.Category);

                dish = new Dish
                {
                    DishName = masterItem.Name,
                    Price = masterItem.BasePrice,
                    ImagePath = masterItem.Image,
                    Description = masterItem.Description,
                    CategoryID = category?.CategoryID ?? 1,
                    IsAvailable = true
                };
                _context.Dishes.Add(dish);
            }
            else
            {
                dish.IsAvailable = !dish.IsAvailable;
            }

            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Cập nhật trạng thái món chi nhánh thành công!", isAvailableAtBranch = dish.IsAvailable });
        }

        // ========================================================
        // 7. THONG KE VA PHAN TICH
        // ========================================================

        [HttpGet("analytics/revenue")]
        public async Task<IActionResult> GetAnalyticsRevenue([FromQuery] string from, [FromQuery] string to)
        {
            var branchId = GetBranchId();

            if (!DateTime.TryParse(from, out var fromDate) || !DateTime.TryParse(to, out var toDate))
            {
                return BadRequest(new { ok = false, message = "Định dạng ngày không hợp lệ." });
            }
            
            // toDate lấy đến cuối ngày
            toDate = toDate.Date.AddDays(1).AddTicks(-1);

            // Lấy tất cả số điện thoại nhân viên thuộc chi nhánh để dự phòng nếu StoreID null
            var branchUserPhones = await _context.Users
                .Where(u => u.StoreID == branchId)
                .Select(u => u.PhoneNumber)
                .ToListAsync();

            var orders = await _context.Orders
                .Where(o => (o.StoreID == branchId || (string.IsNullOrEmpty(o.StoreID) && branchUserPhones.Contains(o.CashierPhone))) && o.Status == "completed" && (o.PaidAt ?? o.CreatedAt) >= fromDate && (o.PaidAt ?? o.CreatedAt) <= toDate)
                .ToListAsync();

            var totalRevenue = orders.Sum(o => o.Total);
            var orderCount = orders.Count;
            var averageOrderValue = orderCount > 0 ? totalRevenue / orderCount : 0;

            // Nhóm theo ngày
            var dailyData = orders
                .GroupBy(o => (o.PaidAt ?? o.CreatedAt).Date)
                .Select(g => new ManagerDailyRevenueDto
                {
                    Date = g.Key.ToString("yyyy-MM-dd"),
                    Amount = g.Sum(o => o.Total),
                    Orders = g.Count()
                })
                .OrderBy(d => d.Date)
                .ToList();

            // Điền các ngày bị thiếu với doanh thu 0
            var allDatesDaily = new List<ManagerDailyRevenueDto>();
            for (var date = fromDate.Date; date <= toDate.Date; date = date.AddDays(1))
            {
                var dateStr = date.ToString("yyyy-MM-dd");
                var existing = dailyData.FirstOrDefault(d => d.Date == dateStr);
                if (existing != null)
                {
                    allDatesDaily.Add(existing);
                }
                else
                {
                    allDatesDaily.Add(new ManagerDailyRevenueDto { Date = dateStr, Amount = 0, Orders = 0 });
                }
            }

            var response = new ManagerRevenueDto
            {
                TotalRevenue = totalRevenue,
                OrderCount = orderCount,
                AverageOrderValue = averageOrderValue,
                DailyRevenue = allDatesDaily
            };

            return Ok(response);
        }

        [HttpGet("analytics/top-dishes")]
        public async Task<IActionResult> GetAnalyticsTopDishes([FromQuery] string from, [FromQuery] string to, [FromQuery] int limit = 10)
        {
            var branchId = GetBranchId();

            if (!DateTime.TryParse(from, out var fromDate) || !DateTime.TryParse(to, out var toDate))
            {
                return BadRequest(new { ok = false, message = "Định dạng ngày không hợp lệ." });
            }

            toDate = toDate.Date.AddDays(1).AddTicks(-1);

            // Lấy tất cả số điện thoại nhân viên thuộc chi nhánh để dự phòng nếu StoreID null
            var branchUserPhones = await _context.Users
                .Where(u => u.StoreID == branchId)
                .Select(u => u.PhoneNumber)
                .ToListAsync();

            // Truy vấn OrderItems của các đơn hàng đã thanh toán tại chi nhánh
            var items = await _context.OrderItems
                .Include(i => i.Order)
                .Where(i => (i.Order.StoreID == branchId || (string.IsNullOrEmpty(i.Order.StoreID) && branchUserPhones.Contains(i.Order.CashierPhone))) && i.Order.Status == "completed" && (i.Order.PaidAt ?? i.Order.CreatedAt) >= fromDate && (i.Order.PaidAt ?? i.Order.CreatedAt) <= toDate)
                .ToListAsync();

            var topDishes = items
                .GroupBy(i => new { i.DishID, i.DishName })
                .Select(g => new ManagerTopDishDto
                {
                    DishId = g.Key.DishID,
                    DishName = g.Key.DishName,
                    TotalQuantity = (int)g.Sum(i => i.Quantity),
                    TotalRevenue = g.Sum(i => i.LineTotal)
                })
                .OrderByDescending(d => d.TotalRevenue)
                .Take(limit)
                .ToList();

            return Ok(topDishes);
        }

        // ========================================================
        // 8. CHAM SOC KHACH HANG
        // ========================================================

        [HttpGet("customers")]
        public async Task<IActionResult> GetCustomers()
        {
            var branchId = GetBranchId();

            // Lấy tất cả các đơn hàng tại chi nhánh này để biết khách hàng nào đã phát sinh giao dịch
            var orders = await _context.Orders
                .Where(o => o.StoreID == branchId && !string.IsNullOrEmpty(o.CustomerPhone))
                .ToListAsync();

            var customerPhones = orders.Select(o => o.CustomerPhone).Distinct().ToList();

            // Lấy thông tin khách hàng từ database
            var dbCustomers = await _context.Customers
                .Where(c => customerPhones.Contains(c.Phone))
                .ToListAsync();

            var result = dbCustomers.Select(c =>
            {
                // Tìm ngày mua cuối cùng của khách hàng này tại chi nhánh
                var customerOrders = orders.Where(o => o.CustomerPhone == c.Phone).ToList();
                var lastOrder = customerOrders.OrderByDescending(o => o.PaidAt ?? o.CreatedAt).FirstOrDefault();

                return new ManagerCustomerDto
                {
                    Id = c.CustomerID.ToString(),
                    BranchId = branchId,
                    FullName = c.FullName,
                    Phone = c.Phone,
                    Email = c.Email,
                    HasOnlineAccount = !string.IsNullOrEmpty(c.Password),
                    LoyaltyPoints = c.LoyaltyPoints,
                    LastOrderAt = lastOrder?.PaidAt ?? lastOrder?.CreatedAt
                };
            }).ToList();

            return Ok(result);
        }

        // ========================================================
        // 9. QUAN LY PHAN HOI KHACH HANG
        // ========================================================
        [HttpGet("feedbacks")]
        public async Task<IActionResult> GetFeedbacks()
        {
            var branchId = GetBranchId();

            var feedbacks = await _context.CustomerFeedbacks
                .Where(f => f.BranchID == branchId)
                .OrderByDescending(f => f.CreatedAt)
                .Select(f => new ManagerFeedbackDto
                {
                    CustomerFeedbackID = f.CustomerFeedbackID,
                    BranchID = f.BranchID,
                    CustomerName = f.CustomerName,
                    Rating = f.Rating,
                    Content = f.Content,
                    Status = f.Status,
                    CreatedAt = f.CreatedAt
                })
                .ToListAsync();

            return Ok(feedbacks);
        }

        [HttpPut("feedbacks/{id}/status")]
        public async Task<IActionResult> UpdateFeedbackStatus(int id, [FromBody] UpdateFeedbackStatusRequest req)
        {
            var feedback = await _context.CustomerFeedbacks.FindAsync(id);
            if (feedback == null)
                return NotFound(new { ok = false, message = "Không tìm thấy phản hồi." });

            feedback.Status = req.Status;
            await _context.SaveChangesAsync();
            return Ok(new { ok = true, message = "Cập nhật trạng thái phản hồi thành công!" });
        }
    }

    // --- DTO ---
    public class AddEmployeeRequest
    {
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public DateTime BirthDate { get; set; }
        public string Address { get; set; } = string.Empty;
        public int RoleID { get; set; }
        public string StoreID { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class UpdateBranchInventoryRequest
    {
        public decimal CurrentStock { get; set; }
    }

    public class CreateBranchImportRequest
    {
        public int IngredientId { get; set; }
        public decimal Quantity { get; set; }
        public string? Note { get; set; }
    }
}
