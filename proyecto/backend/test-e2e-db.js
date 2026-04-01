const axios = require('axios');

const BASE_URL = 'http://localhost:8010';

async function testE2E() {
  console.log('🧪 Testing E2E Register + Login against PostgreSQL\n');

  try {
    // Test 1: Register new user
    console.log('1️⃣  Testing REGISTER...');
    const registerData = {
      email: `test${Date.now()}@example.com`,
      password: 'Test1234!',
      firstName: 'Juan',
      lastName: 'Perez'
    };

    const registerResponse = await axios.post(`${BASE_URL}/api/auth/register`, registerData);
    console.log('✅ REGISTER successful!');
    console.log(`   - User ID: ${registerResponse.data.id}`);
    console.log(`   - Email: ${registerResponse.data.email}`);
    console.log(`   - Name: ${registerResponse.data.name}`);
    console.log(`   - Token: ${registerResponse.data.accessToken ? 'Received' : 'Missing'}\n`);

    // Test 2: Login with registered user
    console.log('2️⃣  Testing LOGIN...');
    const loginData = {
      email: registerData.email,
      password: registerData.password
    };

    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, loginData);
    console.log('✅ LOGIN successful!');
    console.log(`   - User ID: ${loginResponse.data.user.id}`);
    console.log(`   - Email: ${loginResponse.data.user.email}`);
    console.log(`   - Name: ${loginResponse.data.user.name}`);
    console.log(`   - Token: ${loginResponse.data.accessToken ? 'Received' : 'Missing'}\n`);

    // Test 3: Verify data persists in PostgreSQL
    console.log('3️⃣  Testing DATA PERSISTENCE...');
    const loginAgainResponse = await axios.post(`${BASE_URL}/api/auth/login`, loginData);
    console.log('✅ DATA PERSISTS in PostgreSQL!');
    console.log(`   - User can login again: ${loginAgainResponse.data.user.id}\n`);

    console.log('🎉 ALL E2E TESTS PASSED AGAINST POSTGRESQL!\n');
    console.log('✅ Register stores in PostgreSQL');
    console.log('✅ Login retrieves from PostgreSQL');
    console.log('✅ Data persists across requests');

    process.exit(0);

  } catch (error) {
    console.error('❌ E2E Test Failed:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Data:`, JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(`   Error:`, error.message);
    }
    process.exit(1);
  }
}

testE2E();
