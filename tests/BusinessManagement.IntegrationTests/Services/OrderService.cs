using BusinessManagement.Application.Abstractions;
using BusinessManagement.Application.Checkout.Discount;
using BusinessManagement.Application.Checkout.Pricing;
using BusinessManagement.Application.Orders;
using BusinessManagement.Infrastructure.Persistence;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

public static class OrderServices
{
    public static OrderService Create(AppDbContext db, ILogger<OrderService>? logger = null, IReadCache? cache = null)
        => new(db,
               new PricingService(new DiscountCalculator(Array.Empty<IDiscountStrategy>()), new InMemoryVoucherFactory()),
               logger ?? NullLogger<OrderService>.Instance, cache ?? new RecordingReadCache());
}
public sealed class RecordingReadCache : IReadCache
{
    private readonly List<string> _invalidated = new();
    public IReadOnlyList<string> InvalidatedAreas { get { lock (_invalidated) return _invalidated.ToArray(); } }

    public Task<T> GetOrCreateAsync<T>(string area, string key, TimeSpan ttl,
        Func<CancellationToken, Task<T>> factory, CancellationToken ct) => factory(ct);

    public Task InvalidateAsync(string area, CancellationToken ct)
    {
        lock (_invalidated) _invalidated.Add(area);
        return Task.CompletedTask;
    }
}