# Django API Load Testing

Use this guide if your API is built with Django or Django REST Framework.

## Main Things To Know

- Django performance depends heavily on database access and ORM behavior.
- The framework is usually not the first bottleneck; query shape, serialization, and worker count matter more.
- Never test with `runserver`.

## Before You Test

- set `DEBUG = False`
- serve the app with Gunicorn or uWSGI behind Nginx or another reverse proxy
- use production-like middleware only
- configure persistent DB connections if appropriate
- make sure caches, Redis, and background jobs match real usage

## Recommended Runtime Shape

- Gunicorn with multiple workers
- choose worker count based on CPU and endpoint behavior
- start with sync workers for mostly sync Django apps
- consider async only if your stack is truly async end to end

## What Usually Breaks First

- slow ORM queries
- N+1 queries in serializers
- too many joins or missing indexes
- DB connection pool exhaustion
- too many Gunicorn workers for the database size

## What To Watch

- request latency at p95 and p99
- Gunicorn worker timeouts and restarts
- database query time
- PostgreSQL connection count
- CPU and memory per worker

## Test Flow

1. Start with a read-heavy endpoint.
2. Measure query count and response time.
3. Run `examples/k6/load.js` against that endpoint.
4. Increase rate until p95 or error rate breaks your target.
5. If latency rises before CPU is high, inspect the database first.

## Example

```bash
TARGET_URL=http://localhost:8000 PATH=/api/users/123 k6 run examples/k6/load.js
```

## Testing Your Local Django API

If you want a quick local test, do this from your Django project:

1. Start with one real endpoint, not only `/health`.
2. Use production-like settings if you want meaningful numbers.
3. Prefer Gunicorn over Django `runserver` for anything beyond a quick smoke test.

Example local flow:

```bash
gunicorn your_project_name.wsgi:application --bind 127.0.0.1:8000 --workers 4
```

Then from this repository root:

```bash
TARGET_URL=http://127.0.0.1:8000 PATH=/api/users/123/ k6 run examples/k6/smoke.js
TARGET_URL=http://127.0.0.1:8000 PATH=/api/users/123/ k6 run examples/k6/load.js
TARGET_URL=http://127.0.0.1:8000 PATH=/api/users/123/ k6 run examples/k6/stress.js
```

If the endpoint requires auth:

```bash
TARGET_URL=http://127.0.0.1:8000 \
PATH=/api/users/123/ \
HEADERS='{"Authorization":"Token your-token-here"}' \
k6 run examples/k6/load.js
```

If you must use `python manage.py runserver`, treat it only as a setup check, not as your real capacity number.

## Django-Specific Tuning Ideas

- use `select_related` and `prefetch_related`
- reduce serializer work on large list endpoints
- avoid unnecessary middleware
- paginate large responses
- cache expensive reads
- right-size Gunicorn workers rather than only increasing them

## DRF Throttling For Load Tests

If you use Django REST Framework throttling, make sure you are not measuring `429` responses instead of backend capacity.

For a hot endpoint like search, prefer a separate throttle scope instead of raising the global user limit for the whole product.

### Recommended Settings Pattern

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "core.authentication.LocationAwareJWTAuthentication",
    ),
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
        "rest_framework.throttling.ScopedRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "30/minute" if not DEBUG else "1000/minute",
        "user": "100/minute" if not DEBUG else "1000/minute",
        "sensitive": "5/minute",
        "search": "5000/minute",
    },
}
```

### Search View Example

```python
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView


class SearchView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "search"

    def get(self, request, *args, **kwargs):
        ...
```

This is a good default when:

- search is the main product path
- login, register, and OTP should stay tightly limited
- you want to test search throughput without weakening all authenticated traffic

### Choosing The Rate

Use:

`required per-minute limit >= target RPS * 60`

Examples:

- `20 RPS` needs at least `1200/minute`
- `50 RPS` needs at least `3000/minute`
- `100 RPS` needs at least `6000/minute`

Give yourself headroom during tests, so values like `5000/minute` or `10000/minute` are often easier for staged load tests.

### Better Than Changing Global User Throttle

Changing only:

```python
"user": "1000/minute"
```

works, but it is broader than needed.
For most teams, a search-specific scope is cleaner and safer.

### Optional Load-Test Bypass

If you want to keep production throttles intact while testing from a dedicated account, use a custom throttle class.

```python
from django.conf import settings
from rest_framework.throttling import ScopedRateThrottle


class SearchLoadTestThrottle(ScopedRateThrottle):
    scope = "search"

    def allow_request(self, request, view):
        user = getattr(request, "user", None)
        if user and user.is_authenticated:
            email = getattr(user, "email", "")
            if email in getattr(settings, "LOAD_TEST_BYPASS_EMAILS", []):
                return True
        return super().allow_request(request, view)
```

Then:

```python
class SearchView(APIView):
    throttle_classes = [SearchLoadTestThrottle]
    throttle_scope = "search"
```

And in settings:

```python
LOAD_TEST_BYPASS_EMAILS = [
    "loadtest@example.com",
]
```

Use this only for controlled testing with a dedicated account.

### Practical Recommendation

For product-server testing of a search-heavy API:

1. keep `sensitive` limits unchanged
2. keep normal global user throttles unchanged if possible
3. add a high `search` throttle scope
4. use a dedicated load-test user
5. run tests in a defined window and watch DB, cache, and app metrics live

## Safe Interpretation

If Django fails at low RPS, do not assume the framework is the problem.
Check the SQL generated by the endpoint before blaming Django itself.
