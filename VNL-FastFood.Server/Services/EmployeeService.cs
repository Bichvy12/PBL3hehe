using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class EmployeeService
    {
        private readonly ApplicationDbContext _context;
        private readonly PasswordHasherService _passwordHasher;

        public EmployeeService(ApplicationDbContext context, PasswordHasherService passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        public List<EmployeeDto> GetAllEmployees()
        {
            return _context.Users
                .Join(_context.Roles,
                      u => u.RoleID,
                      r => r.RoleID,
                      (u, r) => new { u, r })
                .Join(_context.Stores,
                      ur => ur.u.StoreID,
                      s => s.StoreID,
                      (ur, s) => new { ur.u, ur.r, s })
                .GroupJoin(_context.Accounts,
                      urs => urs.u.PhoneNumber,
                      a   => a.UserPhone,
                      (urs, accounts) => new { urs, accounts })
                .SelectMany(
                      x => x.accounts.DefaultIfEmpty(), 
                      (x, account) => new EmployeeDto
                      {
                          PhoneNumber = x.urs.u.PhoneNumber,
                          FullName    = x.urs.u.FullName,
                          BirthDate   = x.urs.u.BirthDate,
                          Address     = x.urs.u.Address,
                          RoleName    = x.urs.r.RoleName,
                          StoreName   = x.urs.s.StoreName,
                          HasAccount  = account != null,
                          IsActive    = account == null || account.IsActive,
                          Username    = account != null ? account.Username : string.Empty,
                          CitizenID   = x.urs.u.CitizenID,
                          Gender      = x.urs.u.Gender,
                          Email       = x.urs.u.Email,
                      })
                .ToList();
        }

        public List<EmployeeDto> GetEmployeesByStore(string storeId)
        {
            return _context.Users
                .Where(u => u.StoreID == storeId && u.RoleID != 5)
                .Join(_context.Roles,
                      u => u.RoleID,
                      r => r.RoleID,
                      (u, r) => new { u, r })
                .Join(_context.Stores,
                      ur => ur.u.StoreID,
                      s => s.StoreID,
                      (ur, s) => new { ur.u, ur.r, s })
                .GroupJoin(_context.Accounts,
                      urs => urs.u.PhoneNumber,
                      a   => a.UserPhone,
                      (urs, accounts) => new { urs, accounts })
                .SelectMany(
                      x => x.accounts.DefaultIfEmpty(), 
                      (x, account) => new EmployeeDto
                      {
                          PhoneNumber = x.urs.u.PhoneNumber,
                          FullName    = x.urs.u.FullName,
                          BirthDate   = x.urs.u.BirthDate,
                          Address     = x.urs.u.Address,
                          RoleName    = x.urs.r.RoleName,
                          StoreName   = x.urs.s.StoreName,
                          HasAccount  = account != null,
                          IsActive    = account == null || account.IsActive,
                          Username    = account != null ? account.Username : string.Empty,
                          CitizenID   = x.urs.u.CitizenID,
                          Gender      = x.urs.u.Gender,
                          Email       = x.urs.u.Email,
                      })
                .ToList();
        }

        public ServiceResult AddEmployeeWithAccount(CreateEmployeeRequest req)
        {
            if (string.IsNullOrEmpty(req.PhoneNumber) || req.PhoneNumber.Length != 10 || !req.PhoneNumber.All(char.IsDigit))
                return new ServiceResult { Success = false, Message = "Số điện thoại phải chứa đúng 10 chữ số." };

            if (string.IsNullOrEmpty(req.CitizenID) || req.CitizenID.Length != 12 || !req.CitizenID.All(char.IsDigit))
                return new ServiceResult { Success = false, Message = "Số CCCD phải chứa đúng 12 chữ số." };

            if (_context.Users.Any(u => u.PhoneNumber == req.PhoneNumber))
                return new ServiceResult { Success = false, Message = $"Số điện thoại {req.PhoneNumber} đã tồn tại." };

            if (!_context.Roles.Any(r => r.RoleID == req.RoleID))
                return new ServiceResult { Success = false, Message = "RoleID không hợp lệ." };

            if (!_context.Stores.Any(s => s.StoreID == req.StoreID))
                return new ServiceResult { Success = false, Message = "StoreID không hợp lệ." };

            var newUser = new User
            {
                PhoneNumber = req.PhoneNumber,
                FullName    = req.FullName,
                BirthDate   = req.BirthDate,
                Address     = req.Address,
                RoleID      = req.RoleID,
                StoreID     = req.StoreID,
                CitizenID   = req.CitizenID,
                Gender      = req.Gender,
                Email       = req.Email,
            };
            _context.Users.Add(newUser);

            string message = $"Đã thêm nhân viên '{req.FullName}' thành công.";

            if (req.CreateAccountNow)
            {
                string defaultPassword = req.BirthDate.ToString("ddMMyyyy");
                var existingAccount = _context.Accounts.FirstOrDefault(a => a.Username == req.PhoneNumber);
                if (existingAccount != null)
                {
                    existingAccount.Password = _passwordHasher.Hash(defaultPassword);
                    existingAccount.IsActive = true;
                }
                else
                {
                    _context.Accounts.Add(new Account
                    {
                        Username  = req.PhoneNumber,
                        Password  = _passwordHasher.Hash(defaultPassword),
                        UserPhone = req.PhoneNumber,
                        IsActive  = true,
                    });
                }
                message += $" Tài khoản đã được cấp — Username: {req.PhoneNumber}, Password: {defaultPassword}.";
            }
            else
            {
                message += " Gọi POST /api/employee/{phone}/create-account để cấp tài khoản sau.";
            }

            _context.SaveChanges();
            return new ServiceResult { Success = true, Message = message, Data = newUser };
        }

        public ServiceResult GrantAccount(string phoneNumber)
        {
            var user = _context.Users.FirstOrDefault(u => u.PhoneNumber == phoneNumber);
            if (user == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy nhân viên." };

            string defaultPassword = user.BirthDate.ToString("ddMMyyyy");
            var existingAccount = _context.Accounts.FirstOrDefault(a => a.UserPhone == phoneNumber);
            Account? targetAccount = existingAccount;
            if (existingAccount != null)
            {
                existingAccount.Password = _passwordHasher.Hash(defaultPassword);
                existingAccount.IsActive = true;
            }
            else
            {
                var newAccount = new Account
                {
                    Username  = phoneNumber,
                    Password  = _passwordHasher.Hash(defaultPassword),
                    UserPhone = phoneNumber,
                    IsActive  = true,
                };
                _context.Accounts.Add(newAccount);
                targetAccount = newAccount;
            }
            _context.SaveChanges();

            return new ServiceResult
            {
                Success = true,
                Message = $"Cấp tài khoản thành công — Username: {phoneNumber}, Password: {defaultPassword}.",
                Data    = targetAccount,
            };
        }

        public ServiceResult UpdateEmployee(string phoneNumber, UpdateEmployeeRequest req)
        {
            var user = _context.Users.FirstOrDefault(u => u.PhoneNumber == phoneNumber);
            if (user == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy nhân viên." };

            if (!string.IsNullOrEmpty(req.CitizenID) && (req.CitizenID.Length != 12 || !req.CitizenID.All(char.IsDigit)))
                return new ServiceResult { Success = false, Message = "Số CCCD phải chứa đúng 12 chữ số." };

            if (req.RoleID != 0 && !_context.Roles.Any(r => r.RoleID == req.RoleID))
                return new ServiceResult { Success = false, Message = "RoleID không hợp lệ." };

            if (!string.IsNullOrEmpty(req.StoreID) && !_context.Stores.Any(s => s.StoreID == req.StoreID))
                return new ServiceResult { Success = false, Message = "StoreID không hợp lệ." };

            if (!string.IsNullOrEmpty(req.FullName)) user.FullName  = req.FullName;
            if (req.BirthDate != default) user.BirthDate = req.BirthDate;
            if (!string.IsNullOrEmpty(req.Address)) user.Address   = req.Address;
            if (req.RoleID > 0) user.RoleID    = req.RoleID;
            if (!string.IsNullOrEmpty(req.StoreID)) user.StoreID   = req.StoreID;
            if (!string.IsNullOrEmpty(req.CitizenID)) user.CitizenID = req.CitizenID;
            if (!string.IsNullOrEmpty(req.Gender)) user.Gender    = req.Gender;
            if (!string.IsNullOrEmpty(req.Email)) user.Email     = req.Email;

            var account = _context.Accounts.FirstOrDefault(a => a.UserPhone == phoneNumber);
            if (account != null)
            {
                if (!string.IsNullOrEmpty(req.Password))
                {
                    account.Password = _passwordHasher.Hash(req.Password);
                }
                account.IsActive = true;
            }

            _context.SaveChanges();
            return new ServiceResult { Success = true, Message = "Cập nhật thành công.", Data = user };
        }

        public ServiceResult DeleteEmployee(string phoneNumber)
        {
            var user = _context.Users.FirstOrDefault(u => u.PhoneNumber == phoneNumber);
            if (user == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy nhân viên." };

            var account = _context.Accounts.FirstOrDefault(a => a.UserPhone == phoneNumber);
            if (account != null)
            {
                account.IsActive = false;
            }
            else
            {
                _context.Accounts.Add(new Account
                {
                    Username  = phoneNumber,
                    Password  = "",
                    UserPhone = phoneNumber,
                    IsActive  = false,
                });
            }

            _context.SaveChanges();

            return new ServiceResult
            {
                Success = true,
                Message = $"Đã khóa nhân viên '{user.FullName}' thành công."
            };
        }

        public List<EmployeeDto> SearchEmployees(string keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
                return GetAllEmployees();

            keyword = keyword.Trim().ToLower();

            var matchedPhones = _context.Users
                .Where(u => u.FullName.ToLower().Contains(keyword)
                         || u.PhoneNumber.Contains(keyword))
                .Select(u => u.PhoneNumber)
                .ToHashSet();

            return GetAllEmployees()
                .Where(e => matchedPhones.Contains(e.PhoneNumber))
                .ToList();
        }

        public List<Role>  GetRoles()  => _context.Roles.ToList();
        public List<Store> GetStores() => _context.Stores.ToList();
    }
}
