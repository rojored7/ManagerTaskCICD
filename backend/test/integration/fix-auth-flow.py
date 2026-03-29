#!/usr/bin/env python3
"""
Fix integration tests to use login after register for auth tokens
"""
import re
import glob

files_to_fix = [
    "task-api.integration.spec.ts",
    "task-cache.integration.spec.ts",
    "task-hierarchy.integration.spec.ts",
    "task-search.integration.spec.ts",
    "task-state-machine.integration.spec.ts",
]

def fix_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Pattern 1: Single user registration with token extraction
    pattern1 = r"(const registerResponse = await request\(app\.getHttpServer\(\)\)\s+\.post\('/api/auth/register'\)\s+\.send\(\{[^}]+\}\);)\s+expect\(registerResponse\.status\)\.toBe\(201\);\s+authToken = registerResponse\.body\.accessToken;\s+userId = registerResponse\.body\.id;"

    replacement1 = r"""\1

    expect(registerResponse.status).toBe(201);
    userId = registerResponse.body.id;

    // Login to get auth token
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'Test1234!',
      });

    authToken = loginResponse.body.accessToken;"""

    content = re.sub(pattern1, replacement1, content, flags=re.DOTALL)

    # Pattern 2: Multiple user registration scenarios (user2)
    # This is more complex, need to capture the email variable

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"Fixed {filepath}")

for filepath in files_to_fix:
    try:
        fix_file(filepath)
    except FileNotFoundError:
        print(f"Skipping {filepath} (not found)")

print("All files processed")
