using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/manager")]
    [Authorize(Policy = AuthPolicies.Manager)]
    public class ManagerController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordHasherService _passwordHasher;

        public ManagerController(ApplicationDbContext context, PasswordHasherService passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        // ========================================================
        // 1. L?Y DANH SùCH NHùN VIùN THEO CHI NHùNH
        // ========================================================
        [HttpGet("employees/{storeId}")]
        public async Task<IActionResult> GetEmployeesByStore(string storeId)
        {
            // Dùng LINQ Join thay vù Include d? khùng b? l?i Model
            var employees = await (from u in _context.Users
                                   join r in _context.Roles on u.RoleID equals r.RoleID
                                   where u.StoreID == storeId
                                   select new
                                   {
                                       u.PhoneNumber,
                                       u.FullName,
                                       u.BirthDate,
                                       u.Address,
                                       RoleName = r.RoleName, // L?y tùn ch?c v? t? b?ng Roles
                                       u.StoreID
                                   }).ToListAsync();

            return Ok(employees);
        }

        // ========================================================
        // 2. THùM NHùN VIùN M?I (T?o User + Account dang nh?p)
        // ========================================================
        [HttpPost("employees")]
        public async Task<IActionResult> AddEmployee([FromBody] AddEmployeeRequest req)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // Ki?m tra xem s? di?n tho?i dù t?n t?i chua
                if (await _context.Users.AnyAsync(u => u.PhoneNumber == req.PhoneNumber))
                    return BadRequest(new { ok = false, message = "S? di?n tho?i nùy dù du?c s? d?ng!" });

                // 1. T?o thùng tin User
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

                // 2. T?o Account dang nh?p cho nhùn viùn
                var newAccount = new Account
                {
                    Username = req.Username,
                    Password = _passwordHasher.Hash(req.Password), // Th?c t? nùn mù hùa
                    UserPhone = req.PhoneNumber,
                    IsActive = true
                };
                _context.Accounts.Add(newAccount);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return Ok(new { ok = true, message = "Thùm nhùn viùn vù t?o tùi kho?n thùnh cùng!" });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { ok = false, message = "L?i h? th?ng: " + ex.Message });
            }
        }
    }

    // --- DTO h?ng d? li?u ---
    public class AddEmployeeRequest
    {
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public DateTime BirthDate { get; set; }
        public string Address { get; set; } = string.Empty;
        public int RoleID { get; set; }
        public string StoreID { get; set; } = string.Empty;

        // Thùng tin tùi kho?n
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
}
