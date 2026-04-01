#!/usr/bin/env python3
"""
Comprehensive Test Fix Script for Frontend Tests
Automatically fixes common issues in test files
"""

import os
import re
import sys
from pathlib import Path

# Define the root frontend directory
FRONTEND_DIR = Path(__file__).parent

# Common fixes mapping
FIXES = {
    # Fix incorrect TaskStatus values
    r"TaskStatus\.TODO": "TaskStatus.PENDING",
    r"'TODO'": "'PENDING'",
    r'"TODO"': '"PENDING"',
    r"/todo/i": "/pending/i",

    # Fix incorrect prop names
    r"onFiltersChange": "onChange",
    r"onReset": "onClose",

    # Fix missing async keywords
    r"(\s+it\(['\"])([^'\"]+)(['\"],\s*\(\)\s*=>\s*{[^}]*await)": r"\1\2\3",

    # Fix incorrect mock paths
    r"@/pages/LandingPage": "./pages/LandingPage",
    r"default: (\w+)(?!\s*:)": r"LandingPage: \1",
}

def fix_test_file(file_path):
    """Fix common issues in a test file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        original_content = content

        # Apply all fixes
        for pattern, replacement in FIXES.items():
            content = re.sub(pattern, replacement, content)

        # Special fix for async/await issues
        # Find all test functions with await but missing async
        async_pattern = r"(\s+it\(['\"])([^'\"]+)(['\"],\s*)(\(\)\s*=>\s*{[^}]*await)"
        async_replacement = r"\1\2\3async \4"
        content = re.sub(async_pattern, async_replacement, content)

        # Fix missing filters prop in TaskFilters tests
        if 'TaskFilters' in content and '<TaskFilters' in content:
            # Add default filters if missing
            content = re.sub(
                r'<TaskFilters\s+(?!filters)',
                '<TaskFilters filters={defaultFilters} ',
                content
            )

            # Ensure defaultFilters is defined
            if 'defaultFilters' not in content and 'TaskFilters' in content:
                filters_def = """
  const defaultFilters = {
    page: 1,
    limit: 20,
    sortBy: 'createdAt' as const,
    sortOrder: 'desc' as const,
  };

"""
                # Insert after the describe line
                content = re.sub(
                    r"(describe\(['\"]TaskFilters['\"],\s*\(\)\s*=>\s*{\n)",
                    r"\1" + filters_def,
                    content
                )

        # Fix missing test utilities import
        if 'renderWithProviders' in content and '@/test/utils' not in content:
            content = re.sub(
                r"(import[^;]+from '@testing-library/react';)",
                r"\1\nimport { renderWithProviders } from '@/test/utils';",
                content
            )

        # Write back if changed
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        return False

    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False

def find_test_files():
    """Find all test files in the frontend directory."""
    test_files = []
    for root, dirs, files in os.walk(FRONTEND_DIR / 'src'):
        for file in files:
            if file.endswith('.test.tsx') or file.endswith('.test.ts'):
                test_files.append(Path(root) / file)
    return test_files

def main():
    """Main function to fix all test files."""
    print("[FIX] Starting comprehensive test fix...")

    test_files = find_test_files()
    print(f"[INFO] Found {len(test_files)} test files")

    fixed_count = 0
    for test_file in test_files:
        if fix_test_file(test_file):
            print(f"[FIXED] {test_file.relative_to(FRONTEND_DIR)}")
            fixed_count += 1
        else:
            print(f"[SKIP] {test_file.relative_to(FRONTEND_DIR)} (no changes needed)")

    print(f"\n[SUMMARY] Fixed {fixed_count}/{len(test_files)} files")

    # Now run specific fixes for known problematic files
    print("\n[TARGET] Applying targeted fixes...")

    # Fix LoginPage.test.tsx specific issues
    login_test = FRONTEND_DIR / 'src/pages/auth/LoginPage.test.tsx'
    if login_test.exists():
        fix_login_page_tests(login_test)

    # Fix RegisterPage.test.tsx specific issues
    register_test = FRONTEND_DIR / 'src/pages/auth/RegisterPage.test.tsx'
    if register_test.exists():
        fix_register_page_tests(register_test)

    print("\n[DONE] Test fix complete!")
    print("[RUN] Run 'npm test' to check the results")

def fix_login_page_tests(file_path):
    """Apply specific fixes for LoginPage tests."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Fix missing mock setup
        if 'vi.mock' not in content:
            mock_setup = """import { vi } from 'vitest';

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(() => ({
    login: vi.fn(),
    isLoading: false,
    isAuthenticated: false,
    user: null,
  })),
}));

"""
            content = mock_setup + content

        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"[FIXED] Applied specific fixes to LoginPage.test.tsx")

    except Exception as e:
        print(f"[ERROR] Error fixing LoginPage tests: {e}")

def fix_register_page_tests(file_path):
    """Apply specific fixes for RegisterPage tests."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Fix missing mock setup
        if 'vi.mock' not in content:
            mock_setup = """import { vi } from 'vitest';

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(() => ({
    register: vi.fn(),
    isLoading: false,
    isAuthenticated: false,
    user: null,
  })),
}));

"""
            content = mock_setup + content

        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"[FIXED] Applied specific fixes to RegisterPage.test.tsx")

    except Exception as e:
        print(f"[ERROR] Error fixing RegisterPage tests: {e}")

if __name__ == "__main__":
    main()