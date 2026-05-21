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
                return BadRequest(new { Message = "T?n ch?c v? kh?ng du?c d? tr?ng." });

            if (await _context.Roles.AnyAsync(r => r.RoleName.ToLower() == req.RoleName.Trim().ToLower()))
                return BadRequest(new { Message = $"Ch?c v? '{req.RoleName}' d? t?n t?i." });

            var role = new Role { RoleName = req.RoleName.Trim() };
            _context.Roles.Add(role);
            await _context.SaveChangesAsync();
            return Ok(new { Message = $"?? th?m ch?c v? '{role.RoleName}'.", Data = role });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var role = await _context.Roles.FindAsync(id);
            if (role == null)
                return NotFound(new { Message = "Kh?ng t?m th?y ch?c v?." });

            if (await _context.Users.AnyAsync(u => u.RoleID == id))
                return BadRequest(new { Message = "Kh?ng th? x?a ? dang c? nh?n vi?n thu?c ch?c v? n?y." });

            _context.Roles.Remove(role);
            await _context.SaveChangesAsync();
            return Ok(new { Message = $"?? x?a ch?c v? '{role.RoleName}'." });
        }
    }

    public class RoleRequest
    {
        public string RoleName { get; set; } = string.Empty;
    }
}
