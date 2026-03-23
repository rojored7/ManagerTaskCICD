# Database Implementation Tasks - US-002: Verificación de Email

**Story Points**: 2
**Priority**: High
**Dependencies**: US-001 database schema

## Schema Update Tasks

### Task 1: Add Verification Fields to Users Table
- **File**: `migrations/020_add_verification_fields.sql`
- **Description**: Add verification tracking fields
- **SQL**: `ALTER TABLE users ADD COLUMN resend_count INT DEFAULT 0, ADD COLUMN last_resend_at TIMESTAMP NULL;`
- **Estimated Hours**: 0.5

### Task 2: Create Email Verification Log Table
- **File**: `migrations/021_create_verification_log.sql`
- **Description**: Track all verification attempts
- **Acceptance Criteria**: User ID, token used, IP address, result
- **Estimated Hours**: 0.5

### Task 3: Update Verification Tokens Table
- **File**: `migrations/022_update_verification_tokens.sql`
- **Description**: Add fields for better tracking
- **SQL**: `ALTER TABLE email_verification_tokens ADD COLUMN resend_count INT DEFAULT 0, ADD COLUMN parent_token_id UUID NULL;`
- **Estimated Hours**: 0.5

### Task 4: Create Email Templates Table
- **File**: `migrations/023_create_email_templates.sql`
- **Description**: Store email templates for verification
- **Acceptance Criteria**: Template name, subject, body HTML/text, variables
- **Estimated Hours**: 1

### Task 5: Add Indexes for Verification Queries
- **File**: `migrations/024_verification_indexes.sql`
- **Description**: Optimize verification-related queries
- **SQL**: `CREATE INDEX idx_users_verified ON users(verified_at) WHERE verified_at IS NOT NULL;`
- **Estimated Hours**: 0.5

## Data Management Tasks

### Task 6: Create Token Cleanup Job
- **File**: `scripts/cleanup_expired_tokens.sql`
- **Description**: Remove expired unused tokens
- **Acceptance Criteria**: Daily cleanup, keep audit trail
- **Estimated Hours**: 0.5

### Task 7: Insert Default Email Templates
- **File**: `seeds/email_templates.sql`
- **Description**: Default verification email templates
- **Acceptance Criteria**: HTML and text versions, multiple languages
- **Estimated Hours**: 1

### Task 8: Create Verification Analytics View
- **File**: `migrations/025_verification_analytics_view.sql`
- **Description**: Materialized view for verification metrics
- **Acceptance Criteria**: Verification rates, time to verify, resend stats
- **Estimated Hours**: 1

### Task 9: Implement Token Generation Function
- **File**: `migrations/026_token_generation_function.sql`
- **Description**: Database function for secure token generation
- **Acceptance Criteria**: Cryptographically secure, unique constraint
- **Estimated Hours**: 0.5

### Task 10: Create Resend Rate Limit Function
- **File**: `migrations/027_resend_rate_limit_function.sql`
- **Description**: Database function to check resend limits
- **Acceptance Criteria**: Return boolean if resend allowed
- **Estimated Hours**: 0.5

## Performance Optimization Tasks

### Task 11: Partition Verification Log Table
- **File**: `migrations/028_partition_verification_log.sql`
- **Description**: Partition by month for performance
- **Acceptance Criteria**: Auto-create partitions, archive old data
- **Estimated Hours**: 1

### Task 12: Create Verification Status Index
- **File**: `migrations/029_verification_status_index.sql`
- **Description**: Composite index for status queries
- **SQL**: `CREATE INDEX idx_verification_status ON users(id, verified_at, resend_count);`
- **Estimated Hours**: 0.5

### Task 13: Optimize Token Lookup Query
- **File**: `scripts/optimize_token_lookup.sql`
- **Description**: Query optimization for token verification
- **Acceptance Criteria**: Sub-100ms response time
- **Estimated Hours**: 0.5

## Monitoring Tasks

### Task 14: Create Verification Metrics Table
- **File**: `migrations/030_verification_metrics.sql`
- **Description**: Store aggregated verification metrics
- **Acceptance Criteria**: Daily stats, success rates, timing
- **Estimated Hours**: 0.5

### Task 15: Add Verification Triggers
- **File**: `migrations/031_verification_triggers.sql`
- **Description**: Triggers for automatic metric updates
- **Acceptance Criteria**: Update counts, track timing, log changes
- **Estimated Hours**: 1

## Total Database Effort

**Total Story Points**: 2
**Total Estimated Hours**: 10
**Required Skills**: PostgreSQL, SQL, Database Design