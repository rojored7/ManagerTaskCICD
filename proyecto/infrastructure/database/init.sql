-- Task Manager Database Initialization Script
-- PostgreSQL 15 Configuration for Sprint 1

-- Create database with proper encoding
CREATE DATABASE IF NOT EXISTS taskmanager_dev
    WITH
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0;

-- Connect to the database
\c taskmanager_dev;

-- Create schemas for each bounded context
CREATE SCHEMA IF NOT EXISTS task_management;
CREATE SCHEMA IF NOT EXISTS user_management;
CREATE SCHEMA IF NOT EXISTS collaboration;
CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS notification;
CREATE SCHEMA IF NOT EXISTS integration;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create user management tables first (core dependency)
CREATE TABLE IF NOT EXISTS user_management.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create verification tokens table
CREATE TABLE IF NOT EXISTS user_management.verification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management.users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'email_verification', 'password_reset'
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS user_management.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management.users(id) ON DELETE CASCADE,
    plan VARCHAR(50) NOT NULL DEFAULT 'FREE', -- 'FREE', 'PRO', 'BUSINESS'
    task_limit INTEGER NOT NULL DEFAULT 100,
    storage_limit_mb INTEGER NOT NULL DEFAULT 100,
    is_active BOOLEAN DEFAULT true,
    starts_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ends_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON user_management.users(email);
CREATE INDEX IF NOT EXISTS idx_users_active ON user_management.users(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_tokens_user_id ON user_management.verification_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_tokens_token ON user_management.verification_tokens(token);
CREATE INDEX IF NOT EXISTS idx_tokens_expires ON user_management.verification_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON user_management.subscriptions(user_id);

-- Create update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update trigger to users table
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON user_management.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Apply update trigger to subscriptions table
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON user_management.subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions (adjust as needed for production)
GRANT ALL PRIVILEGES ON DATABASE taskmanager_dev TO taskmanager_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA user_management TO taskmanager_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA user_management TO taskmanager_user;
GRANT USAGE ON SCHEMA user_management TO taskmanager_user;

-- Performance tuning settings (applied at session level)
-- These should match the postgresql.conf settings
SET shared_buffers = '256MB';
SET effective_cache_size = '1GB';
SET maintenance_work_mem = '64MB';
SET work_mem = '4MB';

-- Initial data for testing (optional)
-- INSERT INTO user_management.users (email, password_hash, first_name, last_name, is_active, is_verified)
-- VALUES ('admin@taskmanager.com', '$2b$12$LQYZq2JK.YQr0n0oHjHQoOX.yL5Gi3yW3QQvVZXXQXX', 'Admin', 'User', true, true);

COMMENT ON SCHEMA user_management IS 'User authentication, profiles, and subscription management';
COMMENT ON SCHEMA task_management IS 'Core task management functionality';
COMMENT ON SCHEMA collaboration IS 'Team and project collaboration features';
COMMENT ON SCHEMA analytics IS 'Productivity analytics and reporting';
COMMENT ON SCHEMA notification IS 'Notification and alert management';
COMMENT ON SCHEMA integration IS 'External integrations and APIs';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Database initialization completed successfully!';
END $$;