-- Create user_management schema if not exists
CREATE SCHEMA IF NOT EXISTS user_management;

-- Create UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum type for subscription plans
CREATE TYPE user_management.subscription_plan AS ENUM ('FREE', 'PREMIUM', 'BUSINESS');

-- Create users table
CREATE TABLE IF NOT EXISTS user_management.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    "firstName" VARCHAR(100) NOT NULL,
    "lastName" VARCHAR(100) NOT NULL,
    avatar VARCHAR(255),
    "isEmailVerified" BOOLEAN DEFAULT false,
    "subscriptionPlan" user_management.subscription_plan DEFAULT 'FREE',
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'UTC',
    "storageUsed" BIGINT DEFAULT 0,
    preferences JSONB,
    "loginAttempts" INT DEFAULT 0,
    "lockedUntil" TIMESTAMPTZ,
    "emailVerificationToken" VARCHAR(255),
    "emailVerificationExpires" TIMESTAMPTZ,
    "passwordResetToken" VARCHAR(255),
    "passwordResetExpires" TIMESTAMPTZ,
    "refreshTokens" TEXT[],
    "lastLogin" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMPTZ
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_email ON user_management.users(email);
CREATE INDEX IF NOT EXISTS idx_user_email_verification_token ON user_management.users("emailVerificationToken") WHERE "emailVerificationToken" IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_user_password_reset_token ON user_management.users("passwordResetToken") WHERE "passwordResetToken" IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_user_deleted_at ON user_management.users("deletedAt") WHERE "deletedAt" IS NULL;
CREATE INDEX IF NOT EXISTS idx_user_subscription_plan ON user_management.users("subscriptionPlan");

-- Create trigger function for updatedAt
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updatedAt
CREATE TRIGGER update_user_management_users_updated_at
BEFORE UPDATE ON user_management.users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Create verification_tokens table
CREATE TABLE IF NOT EXISTS user_management.verification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management.users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    type VARCHAR(50) NOT NULL, -- 'email_verification' or 'password_reset'
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_verification_token ON user_management.verification_tokens(token);
CREATE INDEX IF NOT EXISTS idx_verification_user_id ON user_management.verification_tokens(user_id);

-- Create migrations tracking table
CREATE TABLE IF NOT EXISTS public.typeorm_migrations (
    id SERIAL PRIMARY KEY,
    timestamp BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    executed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Insert migration record
INSERT INTO public.typeorm_migrations (timestamp, name)
VALUES (1700000000001, 'CreateUserTable1700000000001');

-- Grant permissions to the user
GRANT ALL PRIVILEGES ON SCHEMA user_management TO taskmanager_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA user_management TO taskmanager_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA user_management TO taskmanager_user;