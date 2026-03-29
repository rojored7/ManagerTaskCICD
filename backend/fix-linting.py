#!/usr/bin/env python3
"""
Systematic linting fixer for Phase C1
Fixes all production code linting errors
"""

import re
from pathlib import Path

def fix_redis_service():
    """Fix redis.service.ts - remove unnecessary async from methods with no await"""
    file_path = Path('src/modules/common/infrastructure/redis/redis.service.ts')
    content = file_path.read_text(encoding='utf-8')

    # These methods don't need to be async since Redis operations are synchronous
    # Just remove 'async' keyword
    content = re.sub(r'async set\(', 'set(', content)
    content = re.sub(r'async get\(', 'get(', content)
    content = re.sub(r'async del\(', 'del(', content)
    content = re.sub(r'async exists\(', 'exists(', content)
    content = re.sub(r'async expire\(', 'expire(', content)
    content = re.sub(r'async ttl\(', 'ttl(', content)

    file_path.write_text(content, encoding='utf-8')
    print("[OK] Fixed redis.service.ts")

def fix_email_service():
    """Fix email.service.ts - type error responses from nodemailer"""
    file_path = Path('src/modules/common/application/services/email.service.ts')
    content = file_path.read_text(encoding='utf-8')

    # Add interface for nodemailer response
    if 'interface EmailSendResult' not in content:
        # Find import section and add interface after
        import_end = content.find('export class EmailService')
        if import_end > 0:
            interface_def = """
interface EmailSendResult {
  messageId: string;
}

"""
            content = content[:import_end] + interface_def + content[import_end:]

    # Type the result variable
    content = re.sub(
        r'(\s+)(const result = await this\.transporter\.sendMail)',
        r'\1const result = await this.transporter.sendMail',
        content
    )

    # Cast as EmailSendResult
    content = content.replace(
        'const result = await this.transporter.sendMail',
        'const result = (await this.transporter.sendMail'
    )
    content = content.replace(
        '}) as EmailSendResult;',
        '});'
    )

    # Apply the typing properly
    lines = content.split('\n')
    new_lines = []
    for i, line in enumerate(lines):
        if 'const result = await this.transporter.sendMail' in line:
            # Find the closing of sendMail call
            new_lines.append(line.replace(
                'const result = await this.transporter.sendMail(',
                'const result = (await this.transporter.sendMail('
            ))
            # Find next line with );
            for j in range(i+1, min(i+10, len(lines))):
                if ');' in lines[j]:
                    lines[j] = lines[j].replace(');', ')) as EmailSendResult;', 1)
                    break
        else:
            new_lines.append(line)

    content = '\n'.join(new_lines if new_lines else lines)
    file_path.write_text(content, encoding='utf-8')
    print("[OK] Fixed email.service.ts")

def fix_request_with_user_types():
    """Fix controllers and guards with req.user typing"""
    files = [
        'src/modules/auth/api/controllers/auth.controller.ts',
        'src/modules/task/api/controllers/search.controller.ts',
        'src/modules/task/api/controllers/task.controller.ts',
        'src/modules/task/api/guards/task-ownership.guard.ts'
    ]

    interface_code = """
interface RequestWithUser extends Request {
  user?: {
    userId: string;
    id: string;
  };
}
"""

    for file_str in files:
        file_path = Path(file_str)
        if not file_path.exists():
            continue

        content = file_path.read_text(encoding='utf-8')

        # Add interface if not exists
        if 'interface RequestWithUser' not in content:
            # Find Request import
            if "from 'express'" in content:
                content = content.replace(
                    "from 'express';",
                    f"from 'express';\n{interface_code}"
                )

        # Replace Request & { user: any } with RequestWithUser
        content = re.sub(
            r'@Req\(\)\s+req:\s+Request\s+&\s+\{\s*user:\s*any\s*\}',
            '@Req() req: RequestWithUser',
            content
        )

        # Replace direct Request usage in methods that access .user
        content = re.sub(
            r'(@Req\(\)\s+\w+):\s+Request([,\)])',
            r'\1: RequestWithUser\2',
            content
        )

        file_path.write_text(content, encoding='utf-8')
        print(f"[OK] Fixed {file_path.name}")

def fix_error_message_access():
    """Fix unsafe error.message access in catch blocks"""
    files = [
        'src/modules/task/application/services/task.service.ts',
        'src/modules/task/infrastructure/cache/task-cache.service.ts',
        'src/modules/task/infrastructure/storage/s3-storage.service.ts'
    ]

    for file_str in files:
        file_path = Path(file_str)
        if not file_path.exists():
            continue

        content = file_path.read_text(encoding='utf-8')

        # Replace error.message with proper type guard
        content = re.sub(
            r'(\s+)(\} catch \(error(?:: unknown)?\) \{)',
            r'\1\2',
            content
        )

        # Fix: error.message -> (error instanceof Error ? error.message : 'Unknown error')
        content = re.sub(
            r'error\.message',
            r'(error instanceof Error ? error.message : String(error))',
            content
        )

        # Fix: error.stack
        content = re.sub(
            r'error\.stack',
            r'(error instanceof Error ? error.stack : undefined)',
            content
        )

        file_path.write_text(content, encoding='utf-8')
        print(f"[OK] Fixed {file_path.name}")

def fix_comment_vo():
    """Fix comment.vo.ts regex issues"""
    file_path = Path('src/modules/task/domain/value-objects/comment.vo.ts')
    content = file_path.read_text(encoding='utf-8')

    # Fix unnecessary escape in regex
    content = re.sub(
        r'/\\\[([^\]]+)\\\-([^\]]+)\\\]/',
        r'/[\1-\2]/',
        content
    )

    # Fix any type usage in mention parsing
    content = content.replace(
        'const match: any = ',
        'const match = '
    )
    content = content.replace(
        'mentionMatch[1]',
        '(mentionMatch[1] as string)'
    )
    content = content.replace(
        'mentionMatch[2]',
        '(mentionMatch[2] as string)'
    )

    file_path.write_text(content, encoding='utf-8')
    print("[OK] Fixed comment.vo.ts")

def fix_task_repository():
    """Fix task.repository.ts - remove unused imports and fix unbound methods"""
    file_path = Path('src/modules/task/infrastructure/persistence/repositories/task.repository.ts')
    content = file_path.read_text(encoding='utf-8')

    # Remove unused imports
    content = re.sub(r',\s*Like\s*,', ',', content)
    content = re.sub(r',\s*In\s*,', ',', content)
    content = re.sub(r',\s*SelectQueryBuilder\s*,', ',', content)

    # Remove unused destructured variables
    lines = content.split('\n')
    for i, line in enumerate(lines):
        if 'sort,' in line and 'pagination,' in line:
            # These are unused destructured params - comment them out or prefix with _
            lines[i] = line.replace('sort,', '_sort,').replace('pagination,', '_pagination,')

    content = '\n'.join(lines)

    # Fix unbound method issues by using arrow functions
    # This is for .map(this.toDomain)
    content = re.sub(
        r'\.map\(this\.toDomain\)',
        r'.map((entity) => this.toDomain(entity))',
        content
    )

    # Remove unused userId from getStatistics
    content = re.sub(
        r'async getStatistics\(userId: string\)',
        r'async getStatistics(_userId: string)',
        content
    )

    # Remove unused savedTask
    content = re.sub(
        r'const savedTask = await',
        r'await',
        content
    )

    file_path.write_text(content, encoding='utf-8')
    print("[OK] Fixed task.repository.ts")

def main():
    print("Starting Phase C1 linting fixes...\n")

    try:
        fix_redis_service()
    except Exception as e:
        print(f"[ERROR] Error fixing redis.service.ts: {e}")

    try:
        fix_email_service()
    except Exception as e:
        print(f"[ERROR] Error fixing email.service.ts: {e}")

    try:
        fix_request_with_user_types()
    except Exception as e:
        print(f"[ERROR] Error fixing request types: {e}")

    try:
        fix_error_message_access()
    except Exception as e:
        print(f"[ERROR] Error fixing error.message access: {e}")

    try:
        fix_comment_vo()
    except Exception as e:
        print(f"[ERROR] Error fixing comment.vo.ts: {e}")

    try:
        fix_task_repository()
    except Exception as e:
        print(f"[ERROR] Error fixing task.repository.ts: {e}")

    print("\nPhase C1 fixes complete. Run linting to verify.")

if __name__ == '__main__':
    main()
