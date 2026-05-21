namespace VNL_FastFood.Server.Services;

public class PasswordHasherService
{
    public string Hash(string password) => BCrypt.Net.BCrypt.HashPassword(password);

    public bool Verify(string password, string stored)
    {
        if (string.IsNullOrEmpty(stored)) return false;
        if (stored.StartsWith("$2", StringComparison.Ordinal))
            return BCrypt.Net.BCrypt.Verify(password, stored);
        return password == stored;
    }

    public bool NeedsRehash(string stored) =>
        string.IsNullOrEmpty(stored) || !stored.StartsWith("$2", StringComparison.Ordinal);
}
