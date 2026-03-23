import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics for monitoring
const errorRate = new Rate('errors');
const requestDuration = new Trend('request_duration');
const connectionRefused = new Counter('connection_refused');
const timeouts = new Counter('timeouts');
const dbErrors = new Counter('db_errors');

export const options = {
  stages: [
    { duration: '3m', target: 100 },  // Warm up to 100 users
    { duration: '5m', target: 300 },  // Ramp to 300 users
    { duration: '5m', target: 500 },  // Stress test at 500 users
    { duration: '3m', target: 700 },  // Push to breaking point
    { duration: '5m', target: 500 },  // Back to 500 users
    { duration: '3m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p95<500', 'p99<1000'], // More relaxed for stress test
    errors: ['rate<0.05'], // Allow up to 5% errors
    http_req_failed: ['rate<0.1'], // Allow up to 10% failures under stress
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8011';
const FRONTEND_URL = __ENV.FRONTEND_URL || 'http://localhost:3013';

// Test user pool to avoid registration rate limiting
const testUsers = [];
for (let i = 0; i < 1000; i++) {
  testUsers.push({
    email: `stress.user${i}@test.com`,
    password: 'StressTest123!',
    firstName: 'Stress',
    lastName: `User${i}`
  });
}

export function setup() {
  // Pre-register some users for login tests
  console.log('Setting up test users...');
  for (let i = 0; i < 100; i++) {
    const user = testUsers[i];
    http.post(
      `${BASE_URL}/api/auth/register`,
      JSON.stringify(user),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }
  return { testUsers };
}

export default function (data) {
  const scenario = Math.random();

  if (scenario < 0.3) {
    // 30% - Test authentication flow
    authenticationFlow(data);
  } else if (scenario < 0.5) {
    // 20% - Test API endpoints under load
    apiEndpointTests();
  } else if (scenario < 0.7) {
    // 20% - Test frontend static resources
    frontendLoadTest();
  } else if (scenario < 0.85) {
    // 15% - Test database-heavy operations
    databaseStressTest();
  } else {
    // 15% - Test concurrent connections
    connectionPoolTest();
  }

  sleep(Math.random() * 2);
}

function authenticationFlow(data) {
  group('Authentication Stress', () => {
    const userIndex = Math.floor(Math.random() * 100);
    const user = data.testUsers[userIndex];

    const loginStart = Date.now();
    const loginRes = http.post(
      `${BASE_URL}/api/auth/login`,
      JSON.stringify({
        email: user.email,
        password: user.password
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: '10s',
        tags: { name: 'StressLogin' }
      }
    );

    const loginDuration = Date.now() - loginStart;
    requestDuration.add(loginDuration);

    const loginCheck = check(loginRes, {
      'login successful': (r) => r.status === 200,
      'response under 1s': (r) => r.timings.duration < 1000,
    });

    if (!loginCheck) {
      errorRate.add(1);

      // Check for specific error types
      if (loginRes.status === 0) {
        connectionRefused.add(1);
      } else if (loginRes.status === 408 || loginRes.timings.duration > 10000) {
        timeouts.add(1);
      } else if (loginRes.status >= 500) {
        if (loginRes.body && loginRes.body.includes('database')) {
          dbErrors.add(1);
        }
      }
    } else {
      errorRate.add(0);

      // If login successful, make authenticated requests
      const token = JSON.parse(loginRes.body).accessToken;

      // Rapid fire requests to test rate limiting
      for (let i = 0; i < 5; i++) {
        http.get(
          `${BASE_URL}/api/users/profile`,
          {
            headers: { 'Authorization': `Bearer ${token}` },
            tags: { name: 'StressProfile' }
          }
        );
      }
    }
  });
}

function apiEndpointTests() {
  group('API Endpoint Stress', () => {
    const endpoints = [
      '/api/health',
      '/api/tasks',
      '/api/projects',
      '/api/users',
      '/api/notifications'
    ];

    endpoints.forEach(endpoint => {
      const res = http.get(
        `${BASE_URL}${endpoint}`,
        {
          timeout: '5s',
          tags: { name: `Stress${endpoint}` }
        }
      );

      check(res, {
        'endpoint available': (r) => r.status !== 0,
        'no 5xx errors': (r) => r.status < 500,
      });
    });
  });
}

function frontendLoadTest() {
  group('Frontend Resource Loading', () => {
    // Test static resource loading
    const res = http.batch([
      ['GET', `${FRONTEND_URL}/`, null, { tags: { name: 'Homepage' } }],
      ['GET', `${FRONTEND_URL}/static/js/bundle.js`, null, { tags: { name: 'JSBundle' } }],
      ['GET', `${FRONTEND_URL}/static/css/main.css`, null, { tags: { name: 'CSSBundle' } }],
    ]);

    res.forEach(r => {
      check(r, {
        'resource loaded': (response) => response.status === 200 || response.status === 304,
        'load time under 2s': (response) => response.timings.duration < 2000,
      });
    });
  });
}

function databaseStressTest() {
  group('Database Operations Stress', () => {
    // Create multiple tasks to stress database
    const taskPayload = JSON.stringify({
      title: `Stress Task ${Date.now()}`,
      description: 'Testing database under heavy load',
      priority: 'HIGH',
      status: 'TODO',
      dueDate: new Date(Date.now() + 86400000).toISOString()
    });

    for (let i = 0; i < 10; i++) {
      const res = http.post(
        `${BASE_URL}/api/tasks`,
        taskPayload,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: '5s',
          tags: { name: 'DBStress' }
        }
      );

      if (res.status >= 500 && res.body.includes('database')) {
        dbErrors.add(1);
      }
    }
  });
}

function connectionPoolTest() {
  group('Connection Pool Stress', () => {
    // Open multiple concurrent connections
    const requests = [];
    for (let i = 0; i < 20; i++) {
      requests.push([
        'GET',
        `${BASE_URL}/api/health`,
        null,
        { tags: { name: 'ConnectionPool' } }
      ]);
    }

    const responses = http.batch(requests);

    let refused = 0;
    responses.forEach(r => {
      if (r.status === 0) {
        refused++;
      }
    });

    if (refused > 0) {
      connectionRefused.add(refused);
    }
  });
}

export function handleSummary(data) {
  const report = {
    timestamp: new Date().toISOString(),
    duration: data.state.testRunDurationMs,
    vusMax: data.metrics.vus_max.values.value,
    iterations: data.metrics.iterations.values.count,
    requestsPerSecond: data.metrics.http_reqs.values.rate,
    errorRate: data.metrics.errors ? data.metrics.errors.values.rate : 0,
    p95ResponseTime: data.metrics.http_req_duration.values['p(95)'],
    p99ResponseTime: data.metrics.http_req_duration.values['p(99)'],
    connectionRefused: data.metrics.connection_refused ? data.metrics.connection_refused.values.count : 0,
    timeouts: data.metrics.timeouts ? data.metrics.timeouts.values.count : 0,
    dbErrors: data.metrics.db_errors ? data.metrics.db_errors.values.count : 0,
  };

  return {
    'loadtest/stress-test-report.json': JSON.stringify(report, null, 2),
    'loadtest/stress-test-report.md': generateMarkdownReport(report, data),
    stdout: generateConsoleSummary(report),
  };
}

function generateMarkdownReport(report, data) {
  return `# Stress Test Report

## Test Information
- **Date**: ${report.timestamp}
- **Duration**: ${(report.duration / 1000).toFixed(2)} seconds
- **Peak Virtual Users**: ${report.vusMax}
- **Total Iterations**: ${report.iterations}

## Performance Metrics

### Response Times
- **P95**: ${report.p95ResponseTime.toFixed(2)}ms
- **P99**: ${report.p99ResponseTime.toFixed(2)}ms

### Throughput
- **Requests per Second**: ${report.requestsPerSecond.toFixed(2)}
- **Error Rate**: ${(report.errorRate * 100).toFixed(2)}%

### Error Analysis
- **Connection Refused**: ${report.connectionRefused}
- **Timeouts**: ${report.timeouts}
- **Database Errors**: ${report.dbErrors}

## Recommendations

${generateRecommendations(report)}

## System Behavior Under Load

${analyzeSystemBehavior(report)}
`;
}

function generateRecommendations(report) {
  let recommendations = [];

  if (report.errorRate > 0.05) {
    recommendations.push('- High error rate detected. Consider scaling backend services or optimizing database queries.');
  }

  if (report.connectionRefused > 0) {
    recommendations.push('- Connection refused errors indicate server capacity limits. Increase connection pool size or add more replicas.');
  }

  if (report.dbErrors > 0) {
    recommendations.push('- Database errors detected. Review connection pooling, query optimization, and consider database scaling.');
  }

  if (report.p95ResponseTime > 500) {
    recommendations.push('- P95 response time exceeds target. Implement caching, optimize slow endpoints, or add more compute resources.');
  }

  return recommendations.length > 0 ? recommendations.join('\n') : '- System performed within acceptable parameters.';
}

function analyzeSystemBehavior(report) {
  if (report.vusMax >= 500 && report.errorRate < 0.05) {
    return 'The system successfully handled 500+ concurrent users with acceptable error rates. Auto-scaling appears to be working correctly.';
  } else if (report.errorRate > 0.1) {
    return 'The system showed signs of stress with error rates exceeding 10%. Breaking point appears to be around ' +
           Math.floor(report.vusMax * 0.8) + ' concurrent users.';
  } else {
    return 'The system demonstrated stable performance under the tested load conditions.';
  }
}

function generateConsoleSummary(report) {
  return `
====================================
        STRESS TEST SUMMARY
====================================

Peak Load: ${report.vusMax} virtual users
Duration: ${(report.duration / 1000 / 60).toFixed(2)} minutes
Requests/sec: ${report.requestsPerSecond.toFixed(2)}

Performance:
  P95: ${report.p95ResponseTime.toFixed(2)}ms
  P99: ${report.p99ResponseTime.toFixed(2)}ms
  Error Rate: ${(report.errorRate * 100).toFixed(2)}%

Issues Detected:
  Connection Refused: ${report.connectionRefused}
  Timeouts: ${report.timeouts}
  DB Errors: ${report.dbErrors}

Status: ${report.errorRate < 0.05 ? 'PASSED' : 'FAILED'}
====================================
`;
}