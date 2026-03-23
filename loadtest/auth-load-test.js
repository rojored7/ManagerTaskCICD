import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const loginFailures = new Rate('login_failures');
const registerFailures = new Rate('register_failures');
const authDuration = new Trend('auth_duration');

export const options = {
  stages: [
    { duration: '2m', target: 50 },  // Ramp up to 50 users
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p95<200'], // 95% of requests under 200ms
    http_req_failed: ['rate<0.01'], // Less than 1% errors
    login_failures: ['rate<0.01'],  // Less than 1% login failures
    register_failures: ['rate<0.01'], // Less than 1% registration failures
    auth_duration: ['p95<300'], // 95% of auth flows under 300ms
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8011';

export default function () {
  const startTime = Date.now();

  group('User Registration', () => {
    // Generate unique user data
    const userId = `${__VU}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const registerPayload = JSON.stringify({
      email: `user${userId}@test.com`,
      password: 'TestPass123!',
      firstName: 'Load',
      lastName: 'Test'
    });

    const registerRes = http.post(
      `${BASE_URL}/api/auth/register`,
      registerPayload,
      {
        headers: { 'Content-Type': 'application/json' },
        tags: { name: 'RegisterUser' }
      }
    );

    const registerSuccess = check(registerRes, {
      'registration status is 201': (r) => r.status === 201,
      'registration response time OK': (r) => r.timings.duration < 200,
      'registration has user ID': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.user && body.user.id !== undefined;
        } catch (e) {
          return false;
        }
      }
    });

    registerFailures.add(!registerSuccess);

    sleep(1);

    // Test login with the created user
    if (registerSuccess) {
      group('User Login', () => {
        const loginPayload = JSON.stringify({
          email: JSON.parse(registerPayload).email,
          password: 'TestPass123!',
        });

        const loginRes = http.post(
          `${BASE_URL}/api/auth/login`,
          loginPayload,
          {
            headers: { 'Content-Type': 'application/json' },
            tags: { name: 'LoginUser' }
          }
        );

        const loginSuccess = check(loginRes, {
          'login status is 200': (r) => r.status === 200,
          'login response time OK': (r) => r.timings.duration < 200,
          'access token present': (r) => {
            try {
              const body = JSON.parse(r.body);
              return body.accessToken !== undefined;
            } catch (e) {
              return false;
            }
          },
          'refresh token present': (r) => {
            try {
              const body = JSON.parse(r.body);
              return body.refreshToken !== undefined;
            } catch (e) {
              return false;
            }
          }
        });

        loginFailures.add(!loginSuccess);

        // Test authenticated request if login successful
        if (loginSuccess) {
          const body = JSON.parse(loginRes.body);
          const authToken = body.accessToken;

          group('Authenticated Request', () => {
            const profileRes = http.get(
              `${BASE_URL}/api/users/profile`,
              {
                headers: {
                  'Authorization': `Bearer ${authToken}`,
                  'Content-Type': 'application/json'
                },
                tags: { name: 'GetProfile' }
              }
            );

            check(profileRes, {
              'profile status is 200': (r) => r.status === 200,
              'profile response time OK': (r) => r.timings.duration < 150,
              'profile has correct email': (r) => {
                try {
                  const body = JSON.parse(r.body);
                  return body.email === JSON.parse(registerPayload).email;
                } catch (e) {
                  return false;
                }
              }
            });
          });
        }
      });
    }
  });

  const endTime = Date.now();
  authDuration.add(endTime - startTime);

  sleep(1);
}

export function handleSummary(data) {
  return {
    'loadtest/summary.json': JSON.stringify(data),
    'loadtest/summary.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  const indent = options.indent || '';
  const metrics = data.metrics;

  let summary = '\n=== Load Test Summary ===\n\n';

  // Request metrics
  if (metrics.http_req_duration) {
    summary += `${indent}Response Times:\n`;
    summary += `${indent}  - p95: ${metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
    summary += `${indent}  - p99: ${metrics.http_req_duration.values['p(99)'].toFixed(2)}ms\n`;
  }

  // Error rates
  if (metrics.http_req_failed) {
    summary += `${indent}Error Rate: ${(metrics.http_req_failed.values.rate * 100).toFixed(2)}%\n`;
  }

  // Custom metrics
  if (metrics.login_failures) {
    summary += `${indent}Login Failure Rate: ${(metrics.login_failures.values.rate * 100).toFixed(2)}%\n`;
  }

  if (metrics.register_failures) {
    summary += `${indent}Registration Failure Rate: ${(metrics.register_failures.values.rate * 100).toFixed(2)}%\n`;
  }

  return summary;
}

function htmlReport(data) {
  return `
<!DOCTYPE html>
<html>
<head>
    <title>Load Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; }
        .metric { margin: 10px 0; padding: 10px; background: #f5f5f5; }
        .success { color: green; }
        .failure { color: red; }
        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #4CAF50; color: white; }
    </style>
</head>
<body>
    <h1>Task Manager - Load Test Report</h1>
    <div class="metric">
        <h2>Test Configuration</h2>
        <p>Duration: 9 minutes</p>
        <p>Peak Users: 100</p>
        <p>Target URL: ${BASE_URL}</p>
    </div>
    <div class="metric">
        <h2>Performance Metrics</h2>
        <table>
            <tr>
                <th>Metric</th>
                <th>Value</th>
                <th>Threshold</th>
                <th>Status</th>
            </tr>
            <tr>
                <td>p95 Response Time</td>
                <td>${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms</td>
                <td>&lt; 200ms</td>
                <td class="${data.metrics.http_req_duration.values['p(95)'] < 200 ? 'success' : 'failure'}">
                    ${data.metrics.http_req_duration.values['p(95)'] < 200 ? '✓' : '✗'}
                </td>
            </tr>
            <tr>
                <td>Error Rate</td>
                <td>${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%</td>
                <td>&lt; 1%</td>
                <td class="${data.metrics.http_req_failed.values.rate < 0.01 ? 'success' : 'failure'}">
                    ${data.metrics.http_req_failed.values.rate < 0.01 ? '✓' : '✗'}
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
  `;
}