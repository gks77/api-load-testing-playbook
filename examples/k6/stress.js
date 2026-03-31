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
    stress_test: {
      executor: 'ramping-arrival-rate',
      startRate: Number(__ENV.START_RATE || 50),
      timeUnit: '1s',
      preAllocatedVUs: Number(__ENV.PRE_ALLOCATED_VUS || 100),
      maxVUs: Number(__ENV.MAX_VUS || 1000),
      stages: [
        { target: Number(__ENV.STAGE1_RATE || 100), duration: __ENV.STAGE1_DURATION || '2m' },
        { target: Number(__ENV.STAGE2_RATE || 200), duration: __ENV.STAGE2_DURATION || '2m' },
        { target: Number(__ENV.STAGE3_RATE || 400), duration: __ENV.STAGE3_DURATION || '2m' },
        { target: Number(__ENV.STAGE4_RATE || 800), duration: __ENV.STAGE4_DURATION || '2m' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
  },
};

export default function () {
  const res = http.request(method, targetUrl, body, { headers });
  check(res, {
    'status is 2xx or 3xx': (r) => r.status >= 200 && r.status < 400,
  });
}
