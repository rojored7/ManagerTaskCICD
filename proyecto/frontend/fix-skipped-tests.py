#!/usr/bin/env python3
import os
import re
import sys

def fix_skipped_tests(filepath):
    """Remove all .skip modifiers from test files"""
    if not os.path.exists(filepath):
        print(f"File not found: {filepath}")
        return False

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # Track changes for reporting
    changes = []

    # Fix it.skip(
    pattern = r'it\.skip\('
    matches = re.findall(pattern, content)
    if matches:
        content = re.sub(pattern, 'it(', content)
        changes.append(f"  Fixed {len(matches)} it.skip occurrences")

    # Fix test.skip(
    pattern = r'test\.skip\('
    matches = re.findall(pattern, content)
    if matches:
        content = re.sub(pattern, 'test(', content)
        changes.append(f"  Fixed {len(matches)} test.skip occurrences")

    # Fix describe.skip(
    pattern = r'describe\.skip\('
    matches = re.findall(pattern, content)
    if matches:
        content = re.sub(pattern, 'describe(', content)
        changes.append(f"  Fixed {len(matches)} describe.skip occurrences")

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"FIXED: {filepath}")
        for change in changes:
            print(change)
        return True
    else:
        print(f"SKIP: {filepath} - No changes needed")
        return False

def main():
    # List of test files to fix
    test_files = [
        'src/App.test.tsx',
        'src/features/tasks/components/TaskFilters.test.tsx',
        'src/features/tasks/components/TaskForm.test.tsx',
        'src/features/tasks/components/TaskList.test.tsx',
        'src/features/tasks/components/TaskSearch.test.tsx',
        'src/pages/auth/LoginPage.test.tsx',
        'src/pages/auth/RegisterPage.test.tsx'
    ]

    fixed_count = 0

    print("Fixing skipped tests in frontend...")
    print("=" * 50)

    for file in test_files:
        if fix_skipped_tests(file):
            fixed_count += 1

    print("=" * 50)
    print(f"Fixed {fixed_count} files")

    return 0 if fixed_count > 0 else 1

if __name__ == '__main__':
    sys.exit(main())