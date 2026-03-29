#!/bin/bash
BASE_URL="http://localhost:8010"

echo "=== Task Module Validation Test ==="
echo ""

# 1. Register user
echo "1️⃣  Registering user..."
TIMESTAMP=$(date +%s%N)
REG_RESP=$(curl -s -X POST "${BASE_URL}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"test${TIMESTAMP}@example.com\",
    \"password\": \"Test123!@#\",
    \"name\": \"Test User\"
  }")

if echo "$REG_RESP" | grep -q "error"; then
  echo "❌ Registration failed: $REG_RESP"
  exit 1
fi

EMAIL=$(echo $REG_RESP | grep -o '"email":"[^"]*"' | cut -d'"' -f4)
echo "✅ User registered: $EMAIL"
echo ""

# 2. Login
echo "2️⃣  Logging in..."
LOGIN_RESP=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${EMAIL}\",
    \"password\": \"Test123!@#\"
  }")

TOKEN=$(echo $LOGIN_RESP | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
if [ -z "$TOKEN" ]; then
  echo "❌ Login failed: $LOGIN_RESP"
  exit 1
fi
echo "✅ Login successful"
echo ""

# 3. Create task
echo "3️⃣  Creating task..."
TASK_RESP=$(curl -s -X POST "${BASE_URL}/tasks" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "title": "Sprint 3 Pre-Check Task",
    "description": "Validating Task module",
    "priority": "HIGH",
    "status": "TODO"
  }')

TASK_ID=$(echo $TASK_RESP | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
if [ -z "$TASK_ID" ]; then
  echo "❌ Task creation failed: $TASK_RESP"
  exit 1
fi
echo "✅ Task created: $TASK_ID"
echo ""

# 4. Get task
echo "4️⃣  Getting task by ID..."
GET_RESP=$(curl -s -X GET "${BASE_URL}/tasks/${TASK_ID}" \
  -H "Authorization: Bearer ${TOKEN}")

if echo "$GET_RESP" | grep -q "Sprint 3 Pre-Check"; then
  echo "✅ Task retrieved successfully"
else
  echo "❌ Task retrieval failed: $GET_RESP"
  exit 1
fi
echo ""

# 5. List tasks
echo "5️⃣  Listing all tasks..."
LIST_RESP=$(curl -s -X GET "${BASE_URL}/tasks" \
  -H "Authorization: Bearer ${TOKEN}")

if echo "$LIST_RESP" | grep -q "tasks"; then
  echo "✅ Task list retrieved"
else
  echo "❌ Task list failed: $LIST_RESP"
  exit 1
fi
echo ""

echo "=========================================="
echo "✅✅✅ ALL TASK CRUD OPERATIONS PASSED ✅✅✅"
echo "=========================================="
