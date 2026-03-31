# k6 Examples

These scripts are meant to be simple starting points for backend API testing.

## Supported Environment Variables

- `TARGET_URL`: base URL such as `http://127.0.0.1:8000`
- `PATH`: request path such as `/api/users/123`
- `METHOD`: HTTP method, defaults to `GET`
- `BODY`: request body string
- `HEADERS`: JSON string of request headers

Example:

```bash
TARGET_URL=http://127.0.0.1:8000 \
PATH=/api/users/123 \
METHOD=GET \
k6 run examples/k6/load.js
```

Authenticated Django REST Framework example:

```bash
TARGET_URL=http://127.0.0.1:8000 \
PATH=/api/users/123/ \
HEADERS='{"Authorization":"Token your-token-here"}' \
k6 run examples/k6/load.js
```

POST example:

```bash
TARGET_URL=http://127.0.0.1:8000 \
PATH=/api/orders/ \
METHOD=POST \
HEADERS='{"Content-Type":"application/json","Authorization":"Bearer your-token"}' \
BODY='{"sku":"book-1","qty":2}' \
k6 run examples/k6/load.js
```

## Login Then Load

Use `login-bearer-load.js` if your API requires a login call that returns an access token.

This is especially useful when:

- tokens expire quickly
- tokens are tied to login IP or user-agent
- copied tokens fail on another machine

Example:

```bash
LOGIN_URL=https://api.example.com/api/v1/login/ \
LOGIN_BODY='{"email":"test@example.com","password":"secret"}' \
LOGIN_HEADERS='{"accept":"application/json","Content-Type":"application/json","User-Agent":"load-testing-check/1.0"}' \
TARGET_URL=https://api.example.com \
PATH='/api/v1/search/?type=campaign' \
HEADERS='{"accept":"application/json","User-Agent":"load-testing-check/1.0"}' \
START_RATE=2 \
STAGE1_RATE=5 \
STAGE2_RATE=10 \
STAGE3_RATE=20 \
/opt/homebrew/bin/k6 run examples/k6/login-bearer-load.js
```
