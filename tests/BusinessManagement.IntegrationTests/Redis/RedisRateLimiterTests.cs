
using BusinessManagement.Infrastructure.Redis;
using Microsoft.Extensions.Logging.Abstractions;
using StackExchange.Redis;

namespace BusinessManagement.IntegrationTests.Redis;

public sealed class RedisRateLimiterTests(RedisFixture fixture)
    : IClassFixture<RedisFixture>
{
    private RedisRateLimiter CreateLimiter()
    {
        return new RedisRateLimiter(
            fixture.Multiplexer,
            NullLogger<RedisRateLimiter>.Instance);
    }

    private static string NewKey() => $"test:{Guid.NewGuid():N}";

    [Fact]
    public async Task Hit_ExceedsLimit_BlocksRequest()
    {
        var limiter = CreateLimiter();
        var key = NewKey();

        for (var i = 0; i < 5; i++)
        {
            var result = await limiter.HitAsync(
                key, 5, TimeSpan.FromSeconds(30), CancellationToken.None);

            Assert.True(result.Allowed);
        }

        var blocked = await limiter.HitAsync(
            key, 5, TimeSpan.FromSeconds(30), CancellationToken.None);

        Assert.False(blocked.Allowed);
        Assert.True(blocked.RetryAfter > TimeSpan.Zero);
    }

    [Fact]
    public async Task Hit_DifferentKeys_AreIndependent()
    {
        var limiter = CreateLimiter();

        var keyA = NewKey();
        var keyB = NewKey();

        for (var i = 0; i < 5; i++)
        {
            var result = await limiter.HitAsync(
                keyA, 5, TimeSpan.FromSeconds(30), CancellationToken.None);

            Assert.True(result.Allowed);
        }

        var blockedA = await limiter.HitAsync(
            keyA, 5, TimeSpan.FromSeconds(30), CancellationToken.None);

        var allowedB = await limiter.HitAsync(
            keyB, 5, TimeSpan.FromSeconds(30), CancellationToken.None);

        Assert.False(blockedA.Allowed);
        Assert.True(allowedB.Allowed);
    }

    [Fact]
    public async Task Hit_WindowExpires_AllowsRequestAgain()
    {
        var limiter = CreateLimiter();
        var key = NewKey();

        var first = await limiter.HitAsync(
            key, 1, TimeSpan.FromSeconds(1), CancellationToken.None);

        var blocked = await limiter.HitAsync(
            key, 1, TimeSpan.FromSeconds(1), CancellationToken.None);

        Assert.True(first.Allowed);
        Assert.False(blocked.Allowed);

        var deadline = DateTime.UtcNow.AddSeconds(3);

        while (DateTime.UtcNow < deadline)
        {
            await Task.Delay(50);

            var result = await limiter.HitAsync(
                key, 1, TimeSpan.FromSeconds(1), CancellationToken.None);

            if (result.Allowed)
                return;
        }

        Assert.Fail("Rate limiter did not reset after the window expired.");
    }

    [Fact]
    public async Task Hit_ParallelRequests_AllowsExactlyTheLimit()
    {
        var limiter = CreateLimiter();
        var key = NewKey();

        const int totalRequests = 20;
        const int limit = 5;

        var gate = new TaskCompletionSource(
            TaskCreationOptions.RunContinuationsAsynchronously);

        var tasks = Enumerable.Range(0, totalRequests)
            .Select(async _ =>
            {
                await gate.Task;

                return await limiter.HitAsync(
                    key,
                    limit,
                    TimeSpan.FromSeconds(30),
                    CancellationToken.None);
            })
            .ToArray();

        gate.SetResult();

        var results = await Task.WhenAll(tasks);

        Assert.Equal(limit, results.Count(x => x.Allowed));
        Assert.Equal(
            totalRequests - limit,
            results.Count(x => !x.Allowed));

        Assert.All(
            results.Where(x => !x.Allowed),
            x => Assert.True(x.RetryAfter > TimeSpan.Zero));
    }
}
