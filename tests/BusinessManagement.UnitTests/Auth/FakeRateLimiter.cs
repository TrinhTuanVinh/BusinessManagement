using BusinessManagement.Application.Abstractions;
using BusinessManagement.Application.Auth;

public sealed class FakeRateLimiter : IRateLimiter
{
    public List<string> Keys { get; } = new();
    public Func<string, RateLimitResult> Decide { get; set; } = _ => RateLimitResult.Allow;

    public Task<RateLimitResult> HitAsync(string key, int limit, TimeSpan window, CancellationToken ct)
    {
        Keys.Add(key);
        return Task.FromResult(Decide(key));
    }
}

public class LoginAttemptLimiterTests
{
    [Fact]
    public async Task EnsureAllowed_NormalisesEmailAndNeverPutsItInTheKey()
    {
        var fake = new FakeRateLimiter();
        var sut = new LoginAttemptLimiter(fake);

        await sut.EnsureAllowedAsync("1.2.3.4", "  Alice@Example.com ", CancellationToken.None);
        await sut.EnsureAllowedAsync("1.2.3.4", "alice@example.com", CancellationToken.None);

        Assert.Equal(fake.Keys[0], fake.Keys[2]);
        Assert.DoesNotContain(fake.Keys, k => k.Contains("alice", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task EnsureAllowed_WhenBlocked_ThrowsWithTheLongestRetryAfter()
    {
        var fake = new FakeRateLimiter
        {
            Decide = key => key.StartsWith("login-ip:")
                ? new RateLimitResult(false, TimeSpan.FromSeconds(40))
                : new RateLimitResult(false, TimeSpan.FromSeconds(10))
        };

        var ex = await Assert.ThrowsAsync<TooManyRequestsException>(
            () => new LoginAttemptLimiter(fake).EnsureAllowedAsync("1.2.3.4", "a@b.com", CancellationToken.None));

        Assert.Equal(TimeSpan.FromSeconds(40), ex.RetryAfter);
    }
}