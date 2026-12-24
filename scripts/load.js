import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: Number(__ENV.VUS || 20),
  duration: __ENV.DURATION || '3m',
  noConnectionReuse: true,
};

export default function () {
  const res = http.get((__ENV.BASE_URL || 'http://host.docker.internal:18080') + (__ENV.URL_PATH || '/health/live'));
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(0.05);
}