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
    [Authorize(Policy = AuthPolicies.Director)]
    public class RoleController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public RoleController(ApplicationDbContext context) => _context = context;

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => Ok(await _context.Roles.ToListAsync());

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] RoleRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.RoleName))
                return BadRequest(new { Message = "Tên chức vụ không được để trống." });

            if (await _context.Roles.AnyAsync(r => r.RoleName.ToLower() == req.RoleName.Trim().ToLower()))
                return BadRequest(new { Message = $"Chức vụ '{req.RoleName}' đã tồn tại." });

            var role = new Role { RoleName = req.RoleName.Trim() };
            _context.Roles.Add(role);
            await _context.SaveChangesAsync();
            return Ok(new { Message = $"Đã thêm chức vụ '{role.RoleName}'.", Data = role });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var role = await _context.Roles.FindAsync(id);
            if (role == null)
                return NotFound(new { Message = "Không tìm thấy chức vụ." });

            if (await _context.Users.AnyAsync(u => u.RoleID == id))
                return BadRequest(new { Message = "Không thể xóa vì đang có nhân viên thuộc chức vụ này." });

            _context.Roles.Remove(role);
            await _context.SaveChangesAsync();
            return Ok(new { Message = $"Đã xóa chức vụ '{role.RoleName}'." });
        }
    }

    public class RoleRequest
    {
        public string RoleName { get; set; } = string.Empty;
    }
}
