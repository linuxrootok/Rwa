-- Migration: Add password field to users table
-- Date: 2025-01-03
-- Description: Add password column for user authentication

ALTER TABLE users 
ADD COLUMN password VARCHAR(255) NULL AFTER phone;

-- Update existing users (set a default password for testing)
-- In production, these should be set by users through password reset
UPDATE users 
SET password = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy' 
WHERE password IS NULL;

-- Make password required for new users (application level validation)
-- Note: We keep it nullable in DB to allow migration of existing data


