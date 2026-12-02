using System.Security.Cryptography;
using System.Text;
using BusinessManagement.Application.Abstractions;

namespace BusinessManagement.Application.Auth;

public sealed class LoginAttemptLimiter(IRateLimiter limiter)
{
    private const int PerAccountLimit = 5;
    private const int PerIpLimit = 30;
    private static readonly TimeSpan Window = TimeSpan.FromMinutes(1);

    public async Task EnsureAllowedAsync(string clientAddress, string email, CancellationToken ct)
    {
        var perAccount = await limiter.HitAsync($"login:{clientAddress}:{Hash(email)}", PerAccountLimit, Window, ct);
        var perIp = await limiter.HitAsync($"login-ip:{clientAddress}", PerIpLimit, Window, ct);

        if (perAccount.Allowed && perIp.Allowed) return;
        var retryAfter = perAccount.RetryAfter > perIp.RetryAfter ? perAccount.RetryAfter : perIp.RetryAfter;
        throw new TooManyRequestsException(retryAfter);
    }

    private static string Hash(string value)
        => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value.Trim().ToLowerInvariant())))[..16];
}