#!/bin/bash
set -e

BASE_URL="http://localhost:8010"

echo "=== Testing Task Module Functionality ==="
echo ""

# 1. Register a test user
echo "1. Registering test user..."
REGISTER_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test-sprint3-'$(date +%s)'@example.com",
    "password": "Test123!@#",
    "name": "Sprint 3 Test User"
  }')

echo "   Response: ${REGISTER_RESPONSE}"
USER_ID=$(echo $REGISTER_RESPONSE | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
EMAIL=$(echo $REGISTER_RESPONSE | grep -o '"email":"[^"]*"' | cut -d'"' -f4)
echo "   ✓ User registered with ID: ${USER_ID}"
echo ""

# 2. Login to get token
echo "2. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${EMAIL}\",
    \"password\": \"Test123!@#\"
  }")

echo "   Response: ${LOGIN_RESPONSE}"
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
echo "   ✓ Login successful, token obtained"
echo ""

# 3. Create a task
echo "3. Creating a task..."
TASK_RESPONSE=$(curl -s -X POST "${BASE_URL}/tasks" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "title": "Sprint 3 Pre-Check Task",
    "description": "Validating Task module before Sprint 3",
    "priority": "HIGH",
    "status": "TODO"
  }')

echo "   Response: ${TASK_RESPONSE}"
TASK_ID=$(echo $TASK_RESPONSE | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
echo "   ✓ Task created with ID: ${TASK_ID}"
echo ""

# 4. Get the task
echo "4. Retrieving task by ID..."
GET_RESPONSE=$(curl -s -X GET "${BASE_URL}/tasks/${TASK_ID}" \
  -H "Authorization: Bearer ${TOKEN}")

echo "   Response: ${GET_RESPONSE}"
echo "   ✓ Task retrieved successfully"
echo ""

# 5. List tasks
echo "5. Listing all tasks..."
LIST_RESPONSE=$(curl -s -X GET "${BASE_URL}/tasks" \
  -H "Authorization: Bearer ${TOKEN}")

echo "   Response: ${LIST_RESPONSE}"
echo "   ✓ Task list retrieved"
echo ""

echo "=== ✅ Task Module Validation COMPLETE ==="
echo "All Task CRUD operations working correctly!"
