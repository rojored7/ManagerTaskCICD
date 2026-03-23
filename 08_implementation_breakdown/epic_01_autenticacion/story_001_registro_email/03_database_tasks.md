# Database Implementation Tasks - US-001: Registro de Usuario con Email y Contraseña

**Story Points**: 3
**Priority**: High
**Dependencies**: Database infrastructure must be configured

## Schema Design Tasks

### Task 1: Create Users Table Migration
- **File**: `migrations/001_create_users_table.sql`
- **Description**: Create the main users table with all required fields
- **Acceptance Criteria**:
  - UUID primary key
  - Email unique constraint
  - Password hash field
  - Timestamps (created_at, updated_at)
  - Soft delete support (deleted_at)
- **SQL**:
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    email_normalized VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP NULL,
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);
```
- **Estimated Hours**: 1
- **Dependencies**: None

### Task 2: Create Subscriptions Table Migration
- **File**: `migrations/002_create_subscriptions_table.sql`
- **Description**: Table for user subscription plans
- **Acceptance Criteria**:
  - Link to users table
  - Plan type enum
  - Task limits
  - Billing cycle tracking
- **SQL**:
```sql
CREATE TYPE subscription_plan AS ENUM ('FREE', 'PRO', 'ENTERPRISE');
CREATE TYPE billing_cycle AS ENUM ('MONTHLY', 'YEARLY', 'LIFETIME');

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan subscription_plan NOT NULL DEFAULT 'FREE',
    task_limit INTEGER NOT NULL DEFAULT 100,
    storage_limit_mb INTEGER NOT NULL DEFAULT 100,
    billing_cycle billing_cycle NULL,
    starts_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ends_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
- **Estimated Hours**: 1
- **Dependencies**: Task 1

### Task 3: Create Email Verification Tokens Table
- **File**: `migrations/003_create_verification_tokens_table.sql`
- **Description**: Table for storing email verification tokens
- **Acceptance Criteria**:
  - Secure token storage
  - Expiration tracking
  - One-time use flag
  - Link to user
- **SQL**:
```sql
CREATE TABLE email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_expiry CHECK (expires_at > created_at)
);
```
- **Estimated Hours**: 0.5
- **Dependencies**: Task 1

### Task 4: Create User Preferences Table
- **File**: `migrations/004_create_user_preferences_table.sql`
- **Description**: Table for storing user preferences
- **Acceptance Criteria**:
  - JSON storage for flexible preferences
  - Default values
  - Version tracking
- **SQL**:
```sql
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(50) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(100) DEFAULT 'UTC',
    notification_settings JSONB DEFAULT '{}',
    ui_settings JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
- **Estimated Hours**: 0.5
- **Dependencies**: Task 1

### Task 5: Create Audit Log Table
- **File**: `migrations/005_create_audit_log_table.sql`
- **Description**: Table for tracking user registration attempts
- **Acceptance Criteria**:
  - Track all registration attempts
  - Store IP addresses
  - Success/failure status
  - Detailed error reasons
- **SQL**:
```sql
CREATE TABLE registration_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    ip_address INET NOT NULL,
    user_agent TEXT,
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(255) NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
- **Estimated Hours**: 0.5
- **Dependencies**: None

## Index Creation Tasks

### Task 6: Create Email Lookup Indexes
- **File**: `migrations/006_create_email_indexes.sql`
- **Description**: Indexes for efficient email lookups
- **Acceptance Criteria**:
  - Unique index on email
  - Index on normalized email
  - Partial index for non-deleted users
- **SQL**:
```sql
CREATE UNIQUE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_email_normalized ON users(email_normalized) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_verified ON users(is_verified) WHERE deleted_at IS NULL;
```
- **Estimated Hours**: 0.5
- **Dependencies**: Task 1

### Task 7: Create Token Lookup Indexes
- **File**: `migrations/007_create_token_indexes.sql`
- **Description**: Indexes for verification token queries
- **Acceptance Criteria**:
  - Index on token for fast lookup
  - Composite index for expiry checks
  - Index for cleanup queries
- **SQL**:
```sql
CREATE UNIQUE INDEX idx_verification_token ON email_verification_tokens(token) WHERE used_at IS NULL;
CREATE INDEX idx_verification_expires ON email_verification_tokens(expires_at) WHERE used_at IS NULL;
CREATE INDEX idx_verification_user ON email_verification_tokens(user_id) WHERE used_at IS NULL;
```
- **Estimated Hours**: 0.5
- **Dependencies**: Task 3

### Task 8: Create Subscription Indexes
- **File**: `migrations/008_create_subscription_indexes.sql`
- **Description**: Indexes for subscription queries
- **Acceptance Criteria**:
  - User lookup index
  - Active subscription index
  - Plan type index for analytics
- **SQL**:
```sql
CREATE UNIQUE INDEX idx_subscription_user ON subscriptions(user_id) WHERE ends_at IS NULL OR ends_at > CURRENT_TIMESTAMP;
CREATE INDEX idx_subscription_plan ON subscriptions(plan);
CREATE INDEX idx_subscription_active ON subscriptions(starts_at, ends_at);
```
- **Estimated Hours**: 0.5
- **Dependencies**: Task 2

## Data Management Tasks

### Task 9: Create Disposable Email Domains Table
- **File**: `migrations/009_create_disposable_domains_table.sql`
- **Description**: Reference table for blocking disposable emails
- **Acceptance Criteria**:
  - Domain storage
  - Active flag
  - Update tracking
- **SQL**:
```sql
CREATE TABLE disposable_email_domains (
    id SERIAL PRIMARY KEY,
    domain VARCHAR(255) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert common disposable domains
INSERT INTO disposable_email_domains (domain) VALUES
('tempmail.com'), ('guerrillamail.com'), ('mailinator.com'),
('10minutemail.com'), ('throwaway.email');
```
- **Estimated Hours**: 1
- **Dependencies**: None

### Task 10: Create Database Functions for Email Validation
- **File**: `migrations/010_create_email_functions.sql`
- **Description**: Stored functions for email validation
- **Acceptance Criteria**:
  - Email format validation function
  - Disposable domain check function
  - Email normalization function
- **SQL**:
```sql
CREATE OR REPLACE FUNCTION is_valid_email(email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION is_disposable_email(email TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    domain TEXT;
BEGIN
    domain := split_part(email, '@', 2);
    RETURN EXISTS(SELECT 1 FROM disposable_email_domains WHERE domain = domain AND is_active = TRUE);
END;
$$ LANGUAGE plpgsql;
```
- **Estimated Hours**: 1.5
- **Dependencies**: Task 9

### Task 11: Create Update Triggers
- **File**: `migrations/011_create_update_triggers.sql`
- **Description**: Triggers for automatic timestamp updates
- **Acceptance Criteria**:
  - Auto-update updated_at columns
  - Audit log triggers
  - Data validation triggers
- **SQL**:
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```
- **Estimated Hours**: 1
- **Dependencies**: Tasks 1, 2

## Performance Optimization Tasks

### Task 12: Create Materialized View for User Stats
- **File**: `migrations/012_create_user_stats_view.sql`
- **Description**: Materialized view for registration analytics
- **Acceptance Criteria**:
  - Daily registration counts
  - Verification rates
  - Plan distribution
- **SQL**:
```sql
CREATE MATERIALIZED VIEW user_registration_stats AS
SELECT
    DATE(created_at) as registration_date,
    COUNT(*) as total_registrations,
    COUNT(CASE WHEN is_verified THEN 1 END) as verified_users,
    COUNT(CASE WHEN s.plan = 'FREE' THEN 1 END) as free_users,
    COUNT(CASE WHEN s.plan = 'PRO' THEN 1 END) as pro_users
FROM users u
LEFT JOIN subscriptions s ON u.id = s.user_id
GROUP BY DATE(created_at);

CREATE UNIQUE INDEX ON user_registration_stats (registration_date);
```
- **Estimated Hours**: 1
- **Dependencies**: Tasks 1, 2

### Task 13: Implement Table Partitioning for Audit Log
- **File**: `migrations/013_partition_audit_log.sql`
- **Description**: Partition audit log table by month
- **Acceptance Criteria**:
  - Monthly partitions
  - Automatic partition creation
  - Old partition archival
- **SQL**:
```sql
-- Convert to partitioned table
CREATE TABLE registration_audit_log_new (LIKE registration_audit_log INCLUDING ALL)
PARTITION BY RANGE (created_at);

-- Create initial partitions
CREATE TABLE registration_audit_log_2024_03 PARTITION OF registration_audit_log_new
    FOR VALUES FROM ('2024-03-01') TO ('2024-04-01');

-- Function to auto-create monthly partitions
CREATE OR REPLACE FUNCTION create_monthly_partition() RETURNS void AS $$
-- Implementation details
$$ LANGUAGE plpgsql;
```
- **Estimated Hours**: 2
- **Dependencies**: Task 5

## Data Seeding Tasks

### Task 14: Create Development Seed Data
- **File**: `seeds/001_development_users.sql`
- **Description**: Seed data for development environment
- **Acceptance Criteria**:
  - Test users with different plans
  - Verified and unverified users
  - Various registration dates
- **SQL**:
```sql
-- Development seed data
INSERT INTO users (email, password_hash, full_name, is_verified) VALUES
('test@example.com', '$2b$12$...', 'Test User', TRUE),
('unverified@example.com', '$2b$12$...', 'Unverified User', FALSE);

INSERT INTO subscriptions (user_id, plan, task_limit)
SELECT id, 'FREE', 100 FROM users WHERE email = 'test@example.com';
```
- **Estimated Hours**: 0.5
- **Dependencies**: Tasks 1, 2

### Task 15: Create Test Data Generation Script
- **File**: `scripts/generate_test_users.sql`
- **Description**: Script to generate large volumes of test data
- **Acceptance Criteria**:
  - Generate 10,000 test users
  - Realistic data distribution
  - Performance testing support
- **SQL**:
```sql
DO $$
BEGIN
    FOR i IN 1..10000 LOOP
        INSERT INTO users (email, password_hash, full_name, is_verified)
        VALUES (
            'user' || i || '@test.com',
            '$2b$12$default_hash',
            'Test User ' || i,
            RANDOM() > 0.2
        );
    END LOOP;
END $$;
```
- **Estimated Hours**: 1
- **Dependencies**: Task 1

## Backup and Recovery Tasks

### Task 16: Create Backup Strategy for User Data
- **File**: `scripts/backup_user_data.sh`
- **Description**: Backup script for user-related tables
- **Acceptance Criteria**:
  - Daily automated backups
  - Point-in-time recovery support
  - Encrypted backups
- **Estimated Hours**: 1.5
- **Dependencies**: Tasks 1-5

### Task 17: Create Data Migration Rollback Scripts
- **File**: `migrations/rollback/`
- **Description**: Rollback scripts for each migration
- **Acceptance Criteria**:
  - Rollback for each forward migration
  - Data preservation where possible
  - Transaction safety
- **Estimated Hours**: 1
- **Dependencies**: Tasks 1-5

## Total Database Effort

**Total Story Points**: 3
**Total Estimated Hours**: 16
**Required Skills**: PostgreSQL, SQL, Database Design, Performance Tuning