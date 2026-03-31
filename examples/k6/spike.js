import http from 'k6/http';
import { check } from 'k6';

const baseUrl = __ENV.TARGET_URL || 'http://localhost:8000';
const path = __ENV.PATH || '/health';
const targetUrl = `${baseUrl}${path}`;
const method = (__ENV.METHOD || 'GET').toUpperCase();
const body = __ENV.BODY || null;
const headers = __ENV.HEADERS ? JSON.parse(__ENV.HEADERS) : {};

export const options = {
  scenarios: {
    spike_test: {
      executor: 'ramping-arrival-rate',
      startRate: Number(__ENV.START_RATE || 20),
      timeUnit: '1s',
      preAllocatedVUs: Number(__ENV.PRE_ALLOCATED_VUS || 100),
      maxVUs: Number(__ENV.MAX_VUS || 1200),
      stages: [
        { target: Number(__ENV.BASELINE_RATE || 20), duration: __ENV.BASELINE_DURATION || '1m' },
        { target: Number(__ENV.SPIKE_RATE || 500), duration: __ENV.SPIKE_DURATION || '30s' },
        { target: Number(__ENV.RECOVERY_RATE || 20), duration: __ENV.RECOVERY_DURATION || '2m' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.10'],
  },
};

export default function () {
  const res = http.request(method, targetUrl, body, { headers });
  check(res, {
    'status is 2xx or 3xx': (r) => r.status >= 200 && r.status < 400,
  });
}
