using BusinessManagement.Application.Abstractions;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace BusinessManagement.Infrastructure.Redis;

public sealed class RedisRateLimiter(IConnectionMultiplexer redis, ILogger<RedisRateLimiter> logger) : IRateLimiter
{
    private const string Script = """
        local current = redis.call('INCR', KEYS[1])
        if current == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
        local ttl = redis.call('PTTL', KEYS[1])
        return {current, ttl}
        """;

    public async Task<RateLimitResult> HitAsync(string key, int limit, TimeSpan window, CancellationToken ct)
    {
        try
        {
            var result = (RedisResult[])(await redis.GetDatabase().ScriptEvaluateAsync(
                Script, new RedisKey[] { $"rl:{key}" }, new RedisValue[] { (long)window.TotalMilliseconds }))!;
            var count = (long)result[0];
            var ttlMs = (long)result[1];
            return count <= limit
                ? RateLimitResult.Allow
                : new RateLimitResult(false, TimeSpan.FromMilliseconds(Math.Max(ttlMs, 1000)));
        }
        catch (Exception ex) when (ex is RedisException or TimeoutException)
        {
            logger.LogWarning(ex, "Rate limiter unavailable; allowing the request");
            return RateLimitResult.Allow;
        }
    }
}
