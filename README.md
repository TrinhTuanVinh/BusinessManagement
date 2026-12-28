# Business Management API

[![ci](https://github.com/TrinhTuanVinh/BusinessManagement/actions/workflows/ci.yml/badge.svg)](https://github.com/TrinhTuanVinh/BusinessManagement/actions/workflows/ci.yml)

ASP.NET Core (.NET 10) backend for products, customers and orders. It practises production-style
concerns: transactional stock reservation, JWT with roles, a transactional outbox with RabbitMQ,
and an idempotent consumer.

## Highlights
- Orders reserve stock with an atomic conditional UPDATE inside one transaction; 10 parallel requests for 5 units create exactly 5 orders (integration test).
- Transactional outbox + relay (`FOR UPDATE SKIP LOCKED`, exponential backoff); idempotent consumer, retry queue and dead-letter queue.
- Query-count tests prevent N+1; index choices verified with EXPLAIN ANALYZE (24 ms to under 1 ms on 100k orders).
- Redis-backed login rate limiting (atomic Lua script) and cache-aside with version-based invalidation; Redis is optional and fails open, so an outage degrades protection and speed instead of taking the API down.
- 200+ tests against real PostgreSQL and RabbitMQ (Testcontainers).

## Architecture

```mermaid
flowchart TB
    Client[Client]
    API[ASP.NET Core API]
    DB[(PostgreSQL)]
    Relay[Worker: outbox relay]
    MQ[(RabbitMQ)]
    Consumer[Worker: consumer]
    DLQ[(Dead letter queue)]

    Client -->|HTTP + JWT| API
    API -->|"order + outbox event (one transaction)"| DB
    Relay -->|poll pending events| DB
    Relay -->|publish order.created| MQ
    MQ -->|deliver| Consumer
    MQ -.->|failed messages| DLQ
    Consumer -->|"notification + processed marker (one transaction)"| DB

    classDef service fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef database fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef queue fill:#fef3c7,stroke:#d97706,color:#78350f

    class Client,API,Relay,Consumer service
    class DB database
    class MQ,DLQ queue
```

### Order creation and event delivery

```mermaid
sequenceDiagram
    autonumber

    participant Client
    participant API
    participant DB as PostgreSQL
    participant Relay as Outbox relay
    participant MQ as RabbitMQ
    participant Consumer

    Client->>API: POST /api/orders
    API->>DB: Reserve stock, insert order and outbox row<br/>(one transaction)
    API-->>Client: 201 Created

    Relay->>DB: SELECT pending rows<br/>FOR UPDATE SKIP LOCKED
    Relay->>MQ: Publish order.created
    Relay->>DB: Mark outbox row as processed

    MQ->>Consumer: Deliver message
    Consumer->>DB: Insert notification and processed marker<br/>(one transaction)
    Consumer-->>MQ: ACK
```

## Tech stack
.NET 10 (LTS), ASP.NET Core, EF Core 10, PostgreSQL 18, RabbitMQ 4, Redis 7, xUnit + Testcontainers, Docker Compose, GitHub Actions

## Quick start
Requires Docker.

```bash
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
# edit .env: set POSTGRES_PASSWORD, RABBITMQ_PASSWORD, REDIS_PASSWORD (letters and digits only) and JWT_KEY (at least 32 characters)
docker compose up -d --build
```
- Web UI: http://localhost:3001 (partial, see [`docs/SPEC.md`](docs/SPEC.md))
- API: http://localhost:8080 (health check: `/health`)
- API docs (Swagger UI): http://localhost:8080/swagger
- RabbitMQ management UI: http://localhost:15672 (user and password from `.env`)
- Redis: localhost:6380 (password from `.env`; optional, the API keeps working without it)

Compose refuses to start if a required value is missing. To reset all data: `docker compose down -v`.

## Try it
The commands below use bash and curl. Replace the placeholders in angle brackets with values from the previous responses.

```bash
BASE=http://localhost:8080

# 1. Register and log in (password: at least 10 characters)
curl -s -X POST $BASE/api/auth/register -H "Content-Type: application/json" \
  -d '{"email":"me@example.com","password":"CorrectHorse1!"}'
curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"me@example.com","password":"CorrectHorse1!"}'
# => {"accessToken":"<jwt>","tokenType":"Bearer","expiresAtUtc":"..."}
TOKEN=<paste the accessToken>

# 2. Create a product and a customer
curl -s -X POST $BASE/api/products -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Widget","category":"Tools","price":100000,"stock":10}'
curl -s -X POST $BASE/api/customers -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"fullName":"Alice","email":"alice@example.com"}'

# 3. Create an order (reserves stock; optional "voucherCode": "SALE10" for 10% off)
curl -s -X POST $BASE/api/orders -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"customerId":"<customer id>","items":[{"productId":"<product id>","quantity":2}]}'

# 4. Cancel it (stock is restored exactly once)
curl -s -X POST $BASE/api/orders/<order id>/cancel -H "Authorization: Bearer $TOKEN"
```

Error example, ordering more than the stock (`409 Conflict`, RFC 7807 problem details):
```bash
curl -s -X POST $BASE/api/orders -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"customerId":"<customer id>","items":[{"productId":"<product id>","quantity":1000}]}'
# => {"title":"Conflict","status":409,"detail":"Insufficient stock for product '...'.","traceId":"..."}
```

See the event flow: `docker compose logs worker` shows `Notification created for order ...` shortly after step 3,
and the queue `bm.orders.created` in the RabbitMQ UI stays empty because the consumer acknowledges each message.

### Rate limiting
Logins are limited per account and per IP address (5 attempts per account and 30 per IP, per minute). The sixth failed attempt in a minute returns `429 Too Many Requests` with a `Retry-After` header:
```bash
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
    -d '{"email":"me@example.com","password":"wrong-password"}'
done
# 401 401 401 401 401 429
```
The counters live in Redis, so they are shared by every API instance. If Redis is down the limiter allows the request and logs a warning.

### Roles
Registration always creates a `Staff` user. Admin-only endpoints (deleting a product, `GET /api/reports/top-customers`)
return `403` for Staff. There is no endpoint to promote a user on purpose; use SQL, then log in again to get a new token:
```bash
docker compose exec db psql -U app -d businessmanagement \
  -c "UPDATE \"Users\" SET \"Role\" = 'Admin' WHERE \"Email\" = 'me@example.com';"
```
(Use the PostgreSQL user from your `.env` if you changed it.)

## Run the tests
Requires Docker, because Testcontainers starts real PostgreSQL and RabbitMQ containers (the first run pulls the images).
```bash
dotnet test
```
Highlights: parallel stock reservation, parallel duplicate-message handling, query-count tests, the outbox through to the consumer, and a full HTTP flow on an empty database.

## Development without the API container
```bash
docker compose up -d db rabbitmq redis
dotnet user-secrets set "ConnectionStrings:Default" "<connection string for localhost:5434>" --project src/BusinessManagement.Api
dotnet user-secrets set "Jwt:Key" "<at least 32 characters>" --project src/BusinessManagement.Api
dotnet user-secrets set "Payments:Bank:MerchantAccount" "<any fake value>" --project src/BusinessManagement.Api
# optional: without these two settings Redis is disabled and a no-op cache and rate limiter are used
dotnet user-secrets set "Redis:Enabled" "true" --project src/BusinessManagement.Api
dotnet user-secrets set "Redis:ConnectionString" "localhost:6380,password=<REDIS_PASSWORD>,abortConnect=false,connectTimeout=1000,syncTimeout=500,asyncTimeout=500" --project src/BusinessManagement.Api
dotnet tool restore
dotnet ef database update --project src/BusinessManagement.Infrastructure --startup-project src/BusinessManagement.Api
dotnet run --project src/BusinessManagement.Api
dotnet run --project src/BusinessManagement.Worker      # needs the ConnectionStrings and RabbitMq secrets as well (same UserSecretsId)
```

## Design decisions
- **`DbContext` directly, no generic repository.** EF Core already provides the repository and unit-of-work behaviour; a wrapper would mostly hide `Include` and projections. The context sits behind `IAppDbContext` in the application layer.
- **Stock is reserved with one atomic conditional UPDATE** (`WHERE Stock >= qty`, check the affected rows) inside a transaction, with lines processed in a fixed product order to avoid deadlocks. A `CHECK Stock >= 0` constraint is the last line of defence.
- **Transactional outbox instead of publishing after commit.** Writing the database and the broker is not atomic; the event is stored with the order and a relay publishes it with backoff.
- **At-least-once delivery plus an idempotent consumer.** A `ProcessedMessages` row is written in the same transaction as the effect; a unique index settles races between consumers.
- **RabbitMQ rather than Kafka.** The work is a per-message queue that needs acknowledgements, retry and a dead-letter queue, with a single consumer. Kafka would fit better with several independent consumers or replay.
- **Redis is an optimisation, never the source of truth.** Rate limiting uses one Lua script so the increment and the expiry are atomic under concurrency. The cache uses cache-aside with a short TTL and version-based invalidation (a write bumps the version of an area; old keys simply expire). Timeouts are short and every failure is logged and ignored. Idempotency markers stay in PostgreSQL because they must commit in the same transaction as the change.
- **Layered architecture with dependencies pointing inward** (Domain, Application, Infrastructure, Api). One deliberate compromise: the application layer references EF Core.
- **Strategy and Factory for discount and voucher rules.** The payment adapter and decorator exist with tests but are not wired into the order flow yet.
- **JWT with role claims and a secure-by-default fallback policy;** login errors are identical for a wrong email and a wrong password.
- **Errors map consistently:** 400 for invalid shape, 404 for missing resources, 409 for conflicts, 422 for business-rule violations, and unexpected errors never leak details.
- **Fail-fast configuration:** missing or weak settings (connection string, JWT key, RabbitMQ) stop the app at startup.

More detail and the lessons learned are in `PROJECT_STATUS.md`.

## Known limitations
- No payments or order confirmation yet; pending orders hold stock indefinitely (a job to expire them is missing).
- No `Idempotency-Key` on `POST /api/orders`: retrying a request creates another order.
- Any signed-in user can view and cancel any order (orders are not tied to their creator).
- JWTs cannot be revoked before they expire; only login is rate limited; there is no password change or user management; `401` and `403` have empty bodies.
- Behind a reverse proxy the per-IP login limit needs forwarded headers configured, otherwise every client looks like the proxy; the cache has no stampede protection yet.
- `OutboxMessages` and `ProcessedMessages` grow without bound (a cleanup job is missing), and the relay holds a transaction while publishing a batch.
- Applying migrations at startup (enabled in Compose) is not safe with several API instances; production would run them as a separate job.
- `PUT` is last-write-wins; sorting by name depends on the PostgreSQL collation; `LIKE '%x%'` search cannot use an index.

## Project layout
```
src/
  BusinessManagement.Domain/           entities and their invariants, domain exceptions
  BusinessManagement.Application/      use cases (orders, products, customers, auth), pricing and discounts, ports
  BusinessManagement.Infrastructure/   EF Core and migrations, RabbitMQ, outbox relay, JWT and password hashing
  BusinessManagement.Api/              controllers, request DTOs, middleware, error handling
  BusinessManagement.Worker/           background services: outbox relay and RabbitMQ consumer
tests/
  BusinessManagement.UnitTests/        domain and application logic
  BusinessManagement.IntegrationTests/ real PostgreSQL and RabbitMQ (Testcontainers), HTTP end to end
bm-web/                                   Next.js front end (backend-for-frontend)
scripts/                               seed-dev.sql: sample data for a development database
docker-compose.yml                     PostgreSQL, RabbitMQ, Redis, API, worker and web
.github/workflows/ci.yml               build and test on every push
```

## Kubernetes (local, kind)

Requirements: Docker Desktop, kind, kubectl, and a `.env` file (see `.env.example`). Commands are for PowerShell, run from the repository root.

```powershell
kind create cluster --name bm --config k8s/kind-config.yaml

docker build -t bm-api:0.1.1 -f src/BusinessManagement.Api/Dockerfile .
docker build -t bm-worker:0.1.0 -f src/BusinessManagement.Worker/Dockerfile .
docker build -t bm-migrate:0.1.0 -f src/BusinessManagement.Infrastructure/Dockerfile .
kind load docker-image bm-api:0.1.1 bm-worker:0.1.0 bm-migrate:0.1.0 --name bm

kubectl apply -f k8s/00-namespace.yaml -f k8s/config.yaml
kubectl create secret generic bm-secrets -n bm --from-env-file=.env

kubectl apply -f k8s/postgres.yaml -f k8s/rabbitmq.yaml -f k8s/redis.yaml
kubectl rollout status statefulset/db -n bm
kubectl rollout status statefulset/rabbitmq -n bm
kubectl rollout status deploy/redis -n bm

kubectl apply -f k8s/migrate-job.yaml
kubectl wait --for=condition=complete job --all -n bm --timeout=180s

kubectl apply -f k8s/api.yaml -f k8s/worker.yaml
kubectl apply -f k8s/metrics-server.yaml -f k8s/hpa.yaml
kubectl rollout status deploy/api -n bm
curl.exe -i http://localhost:18080/health/ready
```

`k8s/metrics-server.yaml` is metrics-server v0.9.1 with `--kubelet-insecure-tls`. Use that flag for local testing only.

### Load test

```powershell
docker run --rm --network kind -e BASE_URL=http://bm-control-plane:30080 -e URL_PATH=/health/ready -e DURATION=2m -v "${PWD}/scripts:/scripts" grafana/k6 run --quiet /scripts/load.js
```