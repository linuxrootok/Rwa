-- Migration: Add indexes for search and sort optimization
-- Date: 2025-01-03
-- Description: Add indexes on name and phone fields for better query performance

-- Index on name field (for search and sort)
CREATE INDEX IF NOT EXISTS idx_users_name ON users(name);

-- Index on phone field (for search)
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- Composite index for common search patterns (name + email)
-- Note: email already has UNIQUE index, but this helps with combined searches
CREATE INDEX IF NOT EXISTS idx_users_name_email ON users(name, email);


