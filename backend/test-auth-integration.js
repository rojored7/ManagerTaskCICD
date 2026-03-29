/**
 * Simple authentication test to debug integration test issues
 */
const http = require('http');

// Test data
const testEmail = `test.${Date.now()}@example.com`;
const testData = {
  email: testEmail,
  password: 'Test1234!',
  firstName: 'Test',
  lastName: 'User'
};

function makeRequest(method, path, data) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const jsonBody = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, body: jsonBody, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, body: body, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testAuth() {
  console.log('🧪 Testing Authentication Flow\n');

  // Step 1: Register
  console.log('1. Testing Registration');
  console.log(`   POST /api/auth/register`);
  console.log(`   Email: ${testData.email}\n`);

  const registerResponse = await makeRequest('POST', '/api/auth/register', testData);
  console.log(`   Response Status: ${registerResponse.status}`);
  console.log(`   Response Body:`, JSON.stringify(registerResponse.body, null, 2));
  console.log('');

  if (registerResponse.status !== 201) {
    console.error('❌ Registration failed!');
    return;
  }

  // Step 2: Login
  console.log('2. Testing Login');
  console.log(`   POST /api/auth/login`);

  const loginResponse = await makeRequest('POST', '/api/auth/login', {
    email: testData.email,
    password: testData.password,
  });
  console.log(`   Response Status: ${loginResponse.status}`);
  console.log(`   Response Body:`, JSON.stringify(loginResponse.body, null, 2));
  console.log('');

  if (loginResponse.status !== 200) {
    console.error('❌ Login failed!');
    return;
  }

  if (!loginResponse.body.accessToken) {
    console.error('❌ No access token in response!');
    return;
  }

  console.log('✅ Authentication flow works correctly!');
  console.log(`   Access Token: ${loginResponse.body.accessToken.substring(0, 20)}...`);
}

// Check if backend is running
makeRequest('GET', '/health')
  .then((res) => {
    if (res.status === 200) {
      console.log('✅ Backend is running\n');
      return testAuth();
    } else {
      console.error('❌ Backend is not responding correctly');
      console.error(`   Health check returned: ${res.status}`);
    }
  })
  .catch((err) => {
    console.error('❌ Cannot connect to backend');
    console.error('   Make sure the backend is running on port 3000');
    console.error(`   Error: ${err.message}`);
    process.exit(1);
  });
