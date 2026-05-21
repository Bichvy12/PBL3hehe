using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using VNL_FastFood.Server.Configuration;

namespace VNL_FastFood.Server.Services;

public class JwtTokenService
{
    private readonly JwtSettings _settings;

    public JwtTokenService(IOptions<JwtSettings> settings) => _settings = settings.Value;

    public string CreateStaffToken(string userId, string username, string fullName, string role, string branchId)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, userId),
            new(JwtRegisteredClaimNames.UniqueName, username),
            new(ClaimTypes.Name, fullName),
            new(ClaimTypes.Role, role),
            new("branchId", branchId),
        };
        return CreateToken(claims, _settings.StaffExpireMinutes);
    }

    public string CreateCustomerToken(int customerId, string email, string phone, string fullName)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, customerId.ToString()),
            new(ClaimTypes.Name, fullName),
            new(ClaimTypes.Email, email),
            new(ClaimTypes.MobilePhone, phone),
            new(ClaimTypes.Role, Authorization.AppRoles.CUSTOMER),
        };
        return CreateToken(claims, _settings.CustomerExpireMinutes);
    }

    private string CreateToken(IEnumerable<Claim> claims, int expireMinutes)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.Key));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expireMinutes),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
