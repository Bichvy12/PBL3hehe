using VNL_FastFood.Server.Authorization;

namespace VNL_FastFood.Server.Services;

public static class RoleMapper
{
    public static string ToFrontendRole(int roleId) => roleId switch
    {
        1 => AppRoles.STORE_MANAGER,
        5 => AppRoles.OPERATIONS_DIRECTOR,
        _ => AppRoles.STAFF,
    };
}
