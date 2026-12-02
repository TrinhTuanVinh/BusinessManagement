
using BusinessManagement.Infrastructure.Redis;
using Microsoft.Extensions.Logging.Abstractions;
using StackExchange.Redis;
using System.Diagnostics;

namespace BusinessManagement.IntegrationTests.Redis;

public sealed class RedisUnavailableTests
{
    [Fact]
    public async Task RedisDown_CacheFallsBackToSource_AndLimiterAllows()
    {
        using var dead = await ConnectionMultiplexer.ConnectAsync(
            "localhost:1,abortConnect=false,connectRetry=0," +
            "connectTimeout=200,syncTimeout=200,asyncTimeout=200");

        var cache = new RedisReadCache(
            dead,
            NullLogger<RedisReadCache>.Instance);

        var limiter = new RedisRateLimiter(
            dead,
            NullLogger<RedisRateLimiter>.Instance);

        var factoryCalls = 0;

        Task<int> Factory(CancellationToken ct)
        {
            factoryCalls++;
            return Task.FromResult(42);
        }

        var stopwatch = Stopwatch.StartNew();

        var value = await cache.GetOrCreateAsync(
            "test",
            "key",
            TimeSpan.FromSeconds(5),
            Factory,
            CancellationToken.None);

        var hit = await limiter.HitAsync(
            "test:key",
            1,
            TimeSpan.FromSeconds(5),
            CancellationToken.None);

        stopwatch.Stop();

        Assert.Equal(42, value);
        Assert.Equal(1, factoryCalls);

        Assert.True(hit.Allowed);
        Assert.Equal(TimeSpan.Zero, hit.RetryAfter);

        Assert.True(
            stopwatch.Elapsed < TimeSpan.FromSeconds(3),
            $"Fallback took {stopwatch.Elapsed.TotalMilliseconds} ms.");
    }
}
