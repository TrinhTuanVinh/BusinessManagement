
using BusinessManagement.Infrastructure.Redis;
using Microsoft.Extensions.Logging.Abstractions;

namespace BusinessManagement.IntegrationTests.Redis;

public sealed class RedisReadCacheTests(RedisFixture fixture)
    : IClassFixture<RedisFixture>
{
    private RedisReadCache CreateCache()
    {
        return new RedisReadCache(
            fixture.Multiplexer,
            NullLogger<RedisReadCache>.Instance);
    }

    private static string NewKey() => $"test:{Guid.NewGuid():N}";

    [Fact]
    public async Task GetOrCreate_FirstCallFactory_SecondCallUsesCache()
    {
        var cache = CreateCache();

        var area = NewKey();
        var key = "product:1";

        var factoryCalls = 0;

        Task<int> Factory(CancellationToken ct)
        {
            factoryCalls++;
            return Task.FromResult(42);
        }

        var first = await cache.GetOrCreateAsync(
            area, key, TimeSpan.FromSeconds(30),
            Factory, CancellationToken.None);

        var second = await cache.GetOrCreateAsync(
            area, key, TimeSpan.FromSeconds(30),
            Factory, CancellationToken.None);

        Assert.Equal(42, first);
        Assert.Equal(42, second);
        Assert.Equal(1, factoryCalls);
    }

    [Fact]
    public async Task Invalidate_ThenRead_CallsFactoryAgain()
    {
        var cache = CreateCache();

        var area = NewKey();
        var key = "product:1";

        var factoryCalls = 0;

        Task<int> Factory(CancellationToken ct)
        {
            factoryCalls++;
            return Task.FromResult(factoryCalls * 10);
        }

        var first = await cache.GetOrCreateAsync(
            area, key, TimeSpan.FromMinutes(1),
            Factory, CancellationToken.None);

        await cache.InvalidateAsync(area, CancellationToken.None);

        var second = await cache.GetOrCreateAsync(
            area, key, TimeSpan.FromMinutes(1),
            Factory, CancellationToken.None);

        Assert.Equal(10, first);
        Assert.Equal(20, second);
        Assert.Equal(2, factoryCalls);
    }

    [Fact]
    public async Task GetOrCreate_TtlExpires_CallsFactoryAgain()
    {
        var cache = CreateCache();

        var area = NewKey();
        var key = "product:1";

        var factoryCalls = 0;

        Task<int> Factory(CancellationToken ct)
        {
            factoryCalls++;
            return Task.FromResult(factoryCalls);
        }

        var first = await cache.GetOrCreateAsync(
            area, key, TimeSpan.FromSeconds(1),
            Factory, CancellationToken.None);

        Assert.Equal(1, first);
        Assert.Equal(1, factoryCalls);

        var deadline = DateTime.UtcNow.AddSeconds(3);

        while (DateTime.UtcNow < deadline)
        {
            await Task.Delay(50);

            var result = await cache.GetOrCreateAsync(
                area, key, TimeSpan.FromSeconds(1),
                Factory, CancellationToken.None);

            if (result == 2)
            {
                Assert.Equal(2, factoryCalls);
                return;
            }
        }

        Assert.Fail("Cache entry did not expire within the expected time.");
    }

    [Fact]
    public async Task Invalidate_DifferentAreas_DoesNotAffectOtherArea()
    {
        var cache = CreateCache();

        var areaA = NewKey();
        var areaB = NewKey();

        var callsA = 0;
        var callsB = 0;

        Task<int> FactoryA(CancellationToken ct)
        {
            callsA++;
            return Task.FromResult(100);
        }

        Task<int> FactoryB(CancellationToken ct)
        {
            callsB++;
            return Task.FromResult(200);
        }

        var firstA = await cache.GetOrCreateAsync(
            areaA, "key", TimeSpan.FromMinutes(1),
            FactoryA, CancellationToken.None);

        var firstB = await cache.GetOrCreateAsync(
            areaB, "key", TimeSpan.FromMinutes(1),
            FactoryB, CancellationToken.None);

        await cache.InvalidateAsync(areaA, CancellationToken.None);

        var secondA = await cache.GetOrCreateAsync(
            areaA, "key", TimeSpan.FromMinutes(1),
            FactoryA, CancellationToken.None);

        var secondB = await cache.GetOrCreateAsync(
            areaB, "key", TimeSpan.FromMinutes(1),
            FactoryB, CancellationToken.None);

        Assert.Equal(100, firstA);
        Assert.Equal(200, firstB);
        Assert.Equal(100, secondA);
        Assert.Equal(200, secondB);

        Assert.Equal(2, callsA);
        Assert.Equal(1, callsB);
    }
}
