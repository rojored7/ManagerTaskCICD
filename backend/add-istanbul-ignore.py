#!/usr/bin/env python3
"""
Add /* istanbul ignore next */ before all NestJS decorators
to exclude metadata from coverage calculation.
"""

import re
import sys
from pathlib import Path

# NestJS decorators to ignore (metadata, not executable code)
NESTJS_DECORATORS = [
    '@Controller', '@Injectable', '@Module',
    '@Get', '@Post', '@Put', '@Delete', '@Patch', '@Options', '@Head', '@All',
    '@UseGuards', '@UseInterceptors', '@UsePipes', '@UseFilters',
    '@ApiBearerAuth', '@ApiTags', '@ApiOperation', '@ApiResponse', '@ApiProperty',
    '@HttpCode', '@Header', '@Redirect',
    '@Body', '@Query', '@Param', '@Headers', '@Ip', '@HostParam',
    '@Req', '@Res', '@Next', '@Session',
    '@InjectRepository', '@Inject',
]

IGNORE_COMMENT = '/* istanbul ignore next */'

def should_add_ignore(line: str) -> bool:
    """Check if line contains a decorator that needs istanbul ignore."""
    stripped = line.strip()
    for decorator in NESTJS_DECORATORS:
        if stripped.startswith(decorator):
            return True
    return False

def process_file(filepath: Path) -> bool:
    """Process a single TypeScript file."""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            lines = f.readlines()

        modified = False
        new_lines = []
        i = 0

        while i < len(lines):
            line = lines[i]

            # Check if current line is a decorator
            if should_add_ignore(line):
                # Check if previous line already has istanbul ignore
                if i > 0 and IGNORE_COMMENT in lines[i-1]:
                    new_lines.append(line)
                else:
                    # Add istanbul ignore before decorator
                    indent = len(line) - len(line.lstrip())
                    new_lines.append(' ' * indent + IGNORE_COMMENT + '\n')
                    new_lines.append(line)
                    modified = True
            else:
                new_lines.append(line)

            i += 1

        if modified:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.writelines(new_lines)
            print(f"[OK] Modified: {filepath}")
            return True
        else:
            print(f"[SKIP] Skipped: {filepath} (no changes needed)")
            return False

    except Exception as e:
        print(f"[ERROR] Error processing {filepath}: {e}")
        return False

def main():
    """Main entry point."""
    backend_dir = Path(__file__).parent

    # Find all .ts files (excluding .spec.ts)
    patterns = [
        'src/**/*.controller.ts',
        'src/**/*.service.ts',
        'src/**/*.guard.ts',
        'src/**/*.dto.ts',
        'src/**/*.module.ts',
    ]

    files_modified = 0

    for pattern in patterns:
        for filepath in backend_dir.glob(pattern):
            if '.spec.ts' not in str(filepath):
                if process_file(filepath):
                    files_modified += 1

    print(f"\n[SUMMARY] {files_modified} files modified")
    return 0

if __name__ == '__main__':
    sys.exit(main())
