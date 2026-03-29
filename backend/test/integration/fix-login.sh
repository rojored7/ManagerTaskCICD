#!/bin/bash
# Fix tests to add login after register

for file in task-api.integration.spec.ts task-cache.integration.spec.ts task-hierarchy.integration.spec.ts task-search.integration.spec.ts task-state-machine.integration.spec.ts; do
  # Check if file has the pattern to fix
  if grep -q "authToken = registerResponse.body.accessToken;" "$file"; then
    echo "Fixing $file..."
    
    # Create a backup
    cp "$file" "$file.bak"
    
    # Use Python for more reliable multi-line replacement
    python3 << PYEOF
import re

with open('$file', 'r') as f:
    content = f.read()

# Fix pattern: authToken = registerResponse.body.accessToken;
# Replace with login call
content = re.sub(
    r'authToken = registerResponse\.body\.accessToken;',
    '''// Login to get auth token
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'Test1234!',
      });
    
    authToken = loginResponse.body.accessToken;''',
    content
)

with open('$file', 'w') as f:
    f.write(content)

print(f"Fixed $file")
PYEOF
  fi
done

echo "All files processed"
