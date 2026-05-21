namespace VNL_FastFood.Server.Configuration;

public class JwtSettings
{
    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "VNL-FastFood";
    public string Audience { get; set; } = "VNL-FastFood-Client";
    public int StaffExpireMinutes { get; set; } = 480;
    public int CustomerExpireMinutes { get; set; } = 10080;
}
