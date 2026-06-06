using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;
using VNL_FastFood.Server.Services;
using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/auth")]
    [AllowAnonymous]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordHasherService _passwordHasher;
        private readonly JwtTokenService _jwtTokenService;
        private readonly IWebHostEnvironment _environment;
        private readonly IConfiguration _configuration;

        private static readonly Dictionary<string, (string Otp, DateTime ExpiresAt)> OtpStore = new();

        public AuthController(
            ApplicationDbContext context,
            PasswordHasherService passwordHasher,
            JwtTokenService jwtTokenService,
            IWebHostEnvironment environment,
            IConfiguration configuration)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _jwtTokenService = jwtTokenService;
            _environment = environment;
            _configuration = configuration;
        }

        [HttpPost("staff-login")]
        public async Task<IActionResult> StaffLogin([FromBody] StaffLoginRequest req)
        {
            var accountInfo = await (from a in _context.Accounts
                                     join u in _context.Users on a.UserPhone equals u.PhoneNumber
                                     join r in _context.Roles on u.RoleID equals r.RoleID
                                     join s in _context.Stores on u.StoreID equals s.StoreID
                                     where a.Username == req.Username || a.UserPhone == req.Username
                                     select new { Account = a, User = u, Role = r, Store = s })
                                    .FirstOrDefaultAsync();

            if (accountInfo == null || !accountInfo.Account.IsActive)
                return BadRequest(new { ok = false, message = "Sai tài khoản, mật khẩu hoặc tài khoản bị khóa!" });

            if (!_passwordHasher.Verify(req.Password, accountInfo.Account.Password))
                return BadRequest(new { ok = false, message = "Sai tài khoản, mật khẩu hoặc tài khoản bị khóa!" });

            if (_passwordHasher.NeedsRehash(accountInfo.Account.Password))
            {
                accountInfo.Account.Password = _passwordHasher.Hash(req.Password);
                await _context.SaveChangesAsync();
            }

            var roleFrontend = RoleMapper.ToFrontendRole(accountInfo.User.RoleID);
            var accessToken = _jwtTokenService.CreateStaffToken(
                accountInfo.User.PhoneNumber,
                accountInfo.Account.Username,
                accountInfo.User.FullName,
                roleFrontend,
                accountInfo.User.StoreID);

            return Ok(new
            {
                ok = true,
                message = "Đăng nhập thành công",
                accessToken,
                expiresIn = 480 * 60,
                account = new
                {
                    id = accountInfo.User.PhoneNumber,
                    username = accountInfo.Account.Username,
                    fullName = accountInfo.User.FullName,
                    role = roleFrontend,
                    branchId = accountInfo.User.StoreID,
                    branchName = accountInfo.Store.StoreName
                }
            });
        }

        [HttpPost("customer-register")]
        public async Task<IActionResult> CustomerRegister([FromBody] CustomerRegRequest req)
        {
            if (string.IsNullOrEmpty(req.Phone) || req.Phone.Length != 10 || !req.Phone.All(char.IsDigit))
                return BadRequest(new { ok = false, message = "Số điện thoại phải chứa đúng 10 chữ số." });

            if (await _context.Customers.AnyAsync(c => c.Phone == req.Phone || c.Email == req.Email))
                return BadRequest(new { ok = false, message = "Số điện thoại hoặc Email đã tồn tại!" });

            var cus = new Customer
            {
                FullName = req.FullName,
                Phone = req.Phone,
                Email = req.Email,
                Password = _passwordHasher.Hash(req.Password)
            };

            _context.Customers.Add(cus);
            await _context.SaveChangesAsync();

            var accessToken = _jwtTokenService.CreateCustomerToken(
                cus.CustomerID, cus.Email, cus.Phone, cus.FullName);

            return Ok(new
            {
                ok = true,
                message = "Tạo tài khoản thành công!",
                accessToken,
                accountId = cus.CustomerID,
                account = new
                {
                    id = cus.CustomerID.ToString(),
                    customerID = cus.CustomerID,
                    fullName = cus.FullName,
                    email = cus.Email,
                    phone = cus.Phone,
                    contactNumber = cus.Phone
                }
            });
        }

        [HttpPost("customer-login")]
        public async Task<IActionResult> CustomerLogin([FromBody] CustomerLoginRequest req)
        {
            var cus = await _context.Customers
                .FirstOrDefaultAsync(c => c.Email == req.EmailOrPhone || c.Phone == req.EmailOrPhone);

            if (cus == null || !_passwordHasher.Verify(req.Password, cus.Password))
                return BadRequest(new { ok = false, message = "Email/SĐT hoặc mật khẩu chưa đúng." });

            if (_passwordHasher.NeedsRehash(cus.Password))
            {
                cus.Password = _passwordHasher.Hash(req.Password);
                await _context.SaveChangesAsync();
            }

            var accessToken = _jwtTokenService.CreateCustomerToken(
                cus.CustomerID, cus.Email, cus.Phone, cus.FullName);

            return Ok(new
            {
                ok = true,
                message = "Đăng nhập thành công",
                accessToken,
                account = new
                {
                    id = cus.CustomerID.ToString(),
                    customerID = cus.CustomerID,
                    fullName = cus.FullName,
                    email = cus.Email,
                    phone = cus.Phone,
                    contactNumber = cus.Phone
                }
            });
        }

        [HttpPost("send-otp")]
        public IActionResult SendOtp([FromBody] SendOtpRequest req)
        {
            var otp = Random.Shared.Next(100000, 999999).ToString();
            OtpStore[req.Email.ToLowerInvariant()] = (otp, DateTime.UtcNow.AddMinutes(10));
            Console.WriteLine($"[OTP] {req.Email}: {otp}");

            var response = new Dictionary<string, object>
            {
                ["ok"] = true,
                ["message"] = "Mã xác thực đã được gửi đến email của bạn."
            };

            if (_environment.IsDevelopment())
                response["debug_otp"] = otp;

            var smtpServer = _configuration["Smtp:Server"];
            var smtpPortStr = _configuration["Smtp:Port"];
            var senderEmail = _configuration["Smtp:SenderEmail"];
            var senderPassword = _configuration["Smtp:Password"];
            var senderName = _configuration["Smtp:SenderName"] ?? "VNL FastFood";

            if (!string.IsNullOrEmpty(smtpServer) && 
                !string.IsNullOrEmpty(senderEmail) && 
                !string.IsNullOrEmpty(senderPassword))
            {
                try
                {
                    int smtpPort = int.TryParse(smtpPortStr, out var p) ? p : 587;
                    using (var mail = new MailMessage())
                    {
                        mail.From = new MailAddress(senderEmail, senderName);
                        mail.To.Add(new MailAddress(req.Email));
                        mail.Subject = "VNL FastFood - Mã xác thực đăng ký tài khoản";
                        mail.Body = $@"
                            <h3>Xác thực tài khoản VNL FastFood</h3>
                            <p>Chào bạn,</p>
                            <p>Mã xác thực (OTP) đăng ký tài khoản của bạn là: <strong>{otp}</strong></p>
                            <p>Mã này có hiệu lực trong vòng 10 phút. Vui lòng không chia sẻ mã này với bất kỳ ai.</p>
                            <br/>
                            <p>Trân trọng,</p>
                            <p>Đội ngũ VNL FastFood</p>";
                        mail.IsBodyHtml = true;

                        using (var smtp = new SmtpClient(smtpServer, smtpPort))
                        {
                            smtp.Credentials = new NetworkCredential(senderEmail, senderPassword);
                            smtp.EnableSsl = true;
                            smtp.Send(mail);
                        }
                    }
                    Console.WriteLine($"[Email] Đã gửi OTP thành công tới {req.Email} qua Gmail SMTP.");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Email Error] Không thể gửi mail tới {req.Email}: {ex.Message}");
                }
            }

            return Ok(response);
        }

        [HttpPost("verify-otp")]
        public IActionResult VerifyOtp([FromBody] VerifyOtpRequest req)
        {
            var key = req.Email.ToLowerInvariant();
            if (OtpStore.TryGetValue(key, out var entry) && entry.ExpiresAt > DateTime.UtcNow && entry.Otp == req.Otp)
            {
                OtpStore.Remove(key);
                return Ok(new { ok = true, message = "Xác thực thành công!" });
            }
            return BadRequest(new { ok = false, message = "Mã xác nhận không hợp lệ hoặc đã hết hạn." });
        }

        [Authorize(Policy = AuthPolicies.Staff)]
        [HttpPut("staff-profile")]
        public async Task<IActionResult> UpdateStaffProfile([FromBody] UpdateStaffProfileRequest req)
        {
            var phone = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                        ?? User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value;
            
            if (string.IsNullOrEmpty(phone))
                return Unauthorized(new { ok = false, message = "Không xác định được danh tính nhân viên." });

            var staffInfo = await (from u in _context.Users
                                   join a in _context.Accounts on u.PhoneNumber equals a.UserPhone
                                   join r in _context.Roles on u.RoleID equals r.RoleID
                                   join s in _context.Stores on u.StoreID equals s.StoreID
                                   where u.PhoneNumber == phone
                                   select new { User = u, Account = a, Role = r, Store = s })
                                  .FirstOrDefaultAsync();

            if (staffInfo == null)
                return NotFound(new { ok = false, message = "Không tìm thấy tài khoản nhân viên." });

            // Cập nhật mật khẩu nếu được yêu cầu
            if (!string.IsNullOrEmpty(req.NewPassword))
            {
                if (string.IsNullOrEmpty(req.CurrentPassword))
                    return BadRequest(new { ok = false, message = "Vui lòng nhập mật khẩu hiện tại." });

                if (!_passwordHasher.Verify(req.CurrentPassword, staffInfo.Account.Password))
                    return BadRequest(new { ok = false, message = "Mật khẩu hiện tại chưa chính xác." });

                if (req.NewPassword.Length < 6)
                    return BadRequest(new { ok = false, message = "Mật khẩu mới phải có ít nhất 6 ký tự." });

                staffInfo.Account.Password = _passwordHasher.Hash(req.NewPassword);
            }

            // Cập nhật thông tin cá nhân
            if (!string.IsNullOrEmpty(req.FullName))
                staffInfo.User.FullName = req.FullName.Trim();

            if (!string.IsNullOrEmpty(req.Email))
                staffInfo.User.Email = req.Email.Trim();

            await _context.SaveChangesAsync();

            var roleFrontend = RoleMapper.ToFrontendRole(staffInfo.User.RoleID);

            return Ok(new
            {
                ok = true,
                message = "Cập nhật thông tin cá nhân thành công.",
                account = new
                {
                    id = staffInfo.User.PhoneNumber,
                    username = staffInfo.Account.Username,
                    fullName = staffInfo.User.FullName,
                    email = staffInfo.User.Email,
                    phone = staffInfo.User.PhoneNumber,
                    role = roleFrontend,
                    branchId = staffInfo.User.StoreID,
                    branchName = staffInfo.Store.StoreName
                }
            });
        }
    }

    public class SendOtpRequest { public string Email { get; set; } = string.Empty; }
    public class VerifyOtpRequest { public string Email { get; set; } = string.Empty; public string Otp { get; set; } = string.Empty; }
    public class StaffLoginRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
    public class CustomerRegRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
    public class CustomerLoginRequest
    {
        public string EmailOrPhone { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
    public class UpdateStaffProfileRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string CurrentPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
