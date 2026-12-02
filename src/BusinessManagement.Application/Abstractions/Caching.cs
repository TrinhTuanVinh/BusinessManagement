namespace BusinessManagement.Application.Abstractions;

public readonly record struct RateLimitResult(bool Allowed, TimeSpan RetryAfter)
{
    public static RateLimitResult Allow => new(true, TimeSpan.Zero);
}

public interface IRateLimiter
{
    Task<RateLimitResult> HitAsync(string key, int limit, TimeSpan window, CancellationToken ct);
}

public interface IReadCache
{
    Task<T> GetOrCreateAsync<T>(string area, string key, TimeSpan ttl,
        Func<CancellationToken, Task<T>> factory, CancellationToken ct);
    Task InvalidateAsync(string area, CancellationToken ct);
}

public sealed class TooManyRequestsException(TimeSpan retryAfter)
    : Exception("Too many requests. Please try again later.")
{
    public TimeSpan RetryAfter { get; } = retryAfter;
}
public sealed class NoopReadCache : IReadCache
{
    public Task<T> GetOrCreateAsync<T>(string area, string key, TimeSpan ttl, Func<CancellationToken, Task<T>> factory, CancellationToken ct)
    {
        return factory(ct);
    }

    public Task InvalidateAsync(string area, CancellationToken ct)
    {
        return Task.CompletedTask;
    }
}
public sealed class AlwaysAllowRateLimiter : IRateLimiter
{
    public bool Allow(string key) => true;

    public Task<RateLimitResult> HitAsync(string key, int limit, TimeSpan window, CancellationToken ct)
    {
        return Task.FromResult(RateLimitResult.Allow);
    }
}