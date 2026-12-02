using System.Text.Json;
using BusinessManagement.Application.Abstractions;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace BusinessManagement.Infrastructure.Redis;

public sealed class RedisReadCache(IConnectionMultiplexer redis, ILogger<RedisReadCache> logger) : IReadCache
{
    public async Task<T> GetOrCreateAsync<T>(string area, string key, TimeSpan ttl,
        Func<CancellationToken, Task<T>> factory, CancellationToken ct)
    {
        IDatabase? db = null;
        string? cacheKey = null;
        try
        {
            db = redis.GetDatabase();
            var versionValue = await db.StringGetAsync($"cache:{area}:v");
            var version = versionValue.HasValue ? (long)versionValue : 0;
            cacheKey = $"cache:{area}:{version}:{key}";

            var cached = await db.StringGetAsync(cacheKey);
            if (cached.HasValue) return JsonSerializer.Deserialize<T>((string)cached!)!;
        }
        catch (Exception ex) when (ex is RedisException or TimeoutException or JsonException)
        {
            logger.LogWarning(ex, "Cache read failed for {Area}; falling back to the source", area);
        }

        var value = await factory(ct);

        if (db is not null && cacheKey is not null)
        {
            try { await db.StringSetAsync(cacheKey, JsonSerializer.Serialize(value), ttl); }
            catch (Exception ex) when (ex is RedisException or TimeoutException)
            { logger.LogWarning(ex, "Cache write failed for {Area}", area); }
        }
        return value;
    }

    public async Task InvalidateAsync(string area, CancellationToken ct)
    {
        try { await redis.GetDatabase().StringIncrementAsync($"cache:{area}:v"); }       // khoá cũ tự hết hạn theo TTL
        catch (Exception ex) when (ex is RedisException or TimeoutException)
        { logger.LogWarning(ex, "Cache invalidation failed for {Area}; entries expire by TTL", area); }
    }
}