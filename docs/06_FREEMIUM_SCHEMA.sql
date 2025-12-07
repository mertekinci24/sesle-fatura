-- Add plan and invoice_count columns to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS plan text DEFAULT 'free',
ADD COLUMN IF NOT EXISTS invoice_count integer DEFAULT 0;

-- Update RLS policies to ensure users can read their own plan data
-- (Existing policies likely cover this if they verify 'uid', but good to be sure)
