# Micronaut Load Testing

Use this guide if your API is built with Micronaut.

## Main Things To Know

- Micronaut is designed to reduce runtime overhead, but real API capacity still depends on database, thread pools, serialization, and external calls.
- Low framework overhead does not eliminate downstream bottlenecks.

## Before You Test

- run the production build
- expose runtime and HTTP metrics
- benchmark real auth, validation, and persistence paths
- keep database and cache configuration realistic

## Recommended Runtime Shape

- monitor thread pools and connection pools together
- compare JVM memory behavior under short and long runs
- benchmark both warm and cold cache scenarios

## What Usually Breaks First

- database pool exhaustion
- thread pool pressure
- slow ORM queries
- allocation-heavy endpoints causing GC pressure

## What To Watch

- p95 latency
- CPU and heap usage
- GC behavior
- DB pool wait time
- error rate

## Example

```bash
TARGET_URL=http://localhost:8080 PATH=/api/products k6 run examples/k6/stress.js
```

## Micronaut-Specific Tuning Ideas

- inspect SQL first on slow business endpoints
- size thread and connection pools together
- reduce allocation-heavy transformations on hot paths
- compare warm-cache and cold-cache runs

## Rate Limiting For Load Tests

Micronaut systems may rate limit in filters, gateways, ingress rules, or edge protection.
If those limits are low, the first bottleneck you see may be `429` handling rather than backend saturation.

For hot routes like search:

- keep sensitive routes strict
- apply a separate higher limit for search during tests
- scope any bypass to a test account, key, or source IP

Use:

`required per-minute limit >= target RPS * 60`

Separate rate-limit behavior from backend latency and throughput in your published results.

## Safe Interpretation

If Micronaut serves fewer RPS than expected, look at JVM and database behavior before assuming framework overhead is the cause.
