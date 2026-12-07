using System.Net;
using BusinessManagement.IntegrationTests.Helpers;

[Collection("postgres")]
public class HealthCheckTests : IClassFixture<ApiFactory>
{
    private readonly ApiFactory _factory;
    private readonly PostgresFixture _postgresFixture ;

    public HealthCheckTests(ApiFactory factory, PostgresFixture postgresFixture)
    {
        _factory = factory;
        _postgresFixture = postgresFixture;
    }

    [Fact]
    public async Task GetHealthLive_WhenDatabaseUnavailable_Returns200()
    {
        var factory = _factory.WithWebHostBuilder(builder =>
        {
            builder.UseSetting(
                "ConnectionStrings:Default",
                "Host=127.0.0.1;Port=1;Database=test;Username=test;Password=test;Timeout=1");
        });

        var client = factory.CreateClient();

        var response = await client.GetAsync("/health/live");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GetHealthReady_WhenDatabaseUnavailable_Returns503()
    {
        var factory = _factory.WithWebHostBuilder(builder =>
        {
            builder.UseSetting(
                "ConnectionStrings:Default",
                "Host=127.0.0.1;Port=1;Database=test;Username=test;Password=test;Timeout=1");
        });

        var client = factory.CreateClient();

        var response = await client.GetAsync("/health/ready");

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
    }

    [Fact]
    public async Task GetHealthReady_WhenDatabaseAvailable_Returns200()
    {
        // Sử dụng PostgreSQL từ PostgresFixture
        var factory = _factory.WithWebHostBuilder(builder =>
        {
            builder.UseSetting(
                "ConnectionStrings:Default",
                _postgresFixture.ConnectionString);
        });

        var client = factory.CreateClient();

        var response = await client.GetAsync("/health/ready");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}