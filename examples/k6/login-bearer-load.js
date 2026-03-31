import http from 'k6/http';
import { check } from 'k6';

const targetBaseUrl = __ENV.TARGET_URL || 'http://localhost:8000';
const targetPath = __ENV.PATH || '/health';
const targetUrl = `${targetBaseUrl}${targetPath}`;
const targetMethod = (__ENV.METHOD || 'GET').toUpperCase();
const targetBody = __ENV.BODY || null;

const loginUrl = __ENV.LOGIN_URL;
const loginBody = __ENV.LOGIN_BODY || '';
const loginMethod = (__ENV.LOGIN_METHOD || 'POST').toUpperCase();

const headers = __ENV.HEADERS ? JSON.parse(__ENV.HEADERS) : {};
const loginHeaders = __ENV.LOGIN_HEADERS ? JSON.parse(__ENV.LOGIN_HEADERS) : {};
const accessField = __ENV.ACCESS_FIELD || 'access';

export const options = {
  scenarios: {
    authenticated_load_test: {
      executor: 'ramping-arrival-rate',
      startRate: Number(__ENV.START_RATE || 10),
      timeUnit: '1s',
      preAllocatedVUs: Number(__ENV.PRE_ALLOCATED_VUS || 50),
      maxVUs: Number(__ENV.MAX_VUS || 300),
      stages: [
        { target: Number(__ENV.STAGE1_RATE || 50), duration: __ENV.STAGE1_DURATION || '2m' },
        { target: Number(__ENV.STAGE2_RATE || 100), duration: __ENV.STAGE2_DURATION || '3m' },
        { target: Number(__ENV.STAGE3_RATE || 150), duration: __ENV.STAGE3_DURATION || '3m' },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export function setup() {
  if (!loginUrl) {
    throw new Error('LOGIN_URL is required');
  }

  const loginRes = http.request(loginMethod, loginUrl, loginBody, {
    headers: loginHeaders,
  });

  let parsed = null;
  try {
    parsed = loginRes.json();
  } catch (err) {
    parsed = null;
  }

  const accessToken = parsed && parsed[accessField];

  check(loginRes, {
    'login returned 2xx or 3xx': (r) => r.status >= 200 && r.status < 400,
    'login returned access token': () => Boolean(accessToken),
  });

  if (!accessToken) {
    throw new Error(`Login response did not include '${accessField}'`);
  }

  return { accessToken };
}

export default function (data) {
  const requestHeaders = {
    ...headers,
    Authorization: `Bearer ${data.accessToken}`,
  };

  const res = http.request(targetMethod, targetUrl, targetBody, {
    headers: requestHeaders,
  });

  check(res, {
    'status is 2xx or 3xx': (r) => r.status >= 200 && r.status < 400,
  });
}
