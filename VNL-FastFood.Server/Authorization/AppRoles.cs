namespace VNL_FastFood.Server.Authorization;

public static class AppRoles
{
    public const string STAFF = "STAFF";
    public const string STORE_MANAGER = "STORE_MANAGER";
    public const string OPERATIONS_DIRECTOR = "OPERATIONS_DIRECTOR";
    public const string CUSTOMER = "CUSTOMER";

    public const string StaffRoles = $"{STAFF},{STORE_MANAGER},{OPERATIONS_DIRECTOR}";
    public const string ManagerRoles = $"{STORE_MANAGER},{OPERATIONS_DIRECTOR}";
}

public static class AuthPolicies
{
    public const string Staff = "Staff";
    public const string Manager = "Manager";
    public const string Director = "Director";
    public const string Customer = "Customer";
}
