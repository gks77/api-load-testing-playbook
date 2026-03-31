import http from 'k6/http';
import { check, sleep } from 'k6';

const targetUrl = `${__ENV.TARGET_URL || 'http://localhost:8000'}${__ENV.PATH || '/health'}`;
const method = (__ENV.METHOD || 'GET').toUpperCase();
const body = __ENV.BODY || null;
const headers = __ENV.HEADERS ? JSON.parse(__ENV.HEADERS) : {};

export const options = {
  vus: Number(__ENV.VUS || 1),
  duration: __ENV.DURATION || '15s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
  },
};

export default function () {
  const res = http.request(method, targetUrl, body, { headers });
  check(res, {
    'status is 2xx or 3xx': (r) => r.status >= 200 && r.status < 400,
  });
  sleep(1);
}
