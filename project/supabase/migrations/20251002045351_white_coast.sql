/*
  # Safe Orders Table Creation

  1. New Tables
    - `orders` (only if it doesn't exist)
      - `id` (uuid, primary key, auto-generated)
      - `table_number` (text, nullable)
      - `items` (jsonb, nullable)
      - `total_amount` (numeric, nullable)
      - `gst_amount` (numeric, nullable)
      - `payment_mode` (text, nullable)
      - `status` (text, nullable)
      - `deleted_by` (text, nullable)
      - `deletion_reason` (text, nullable)
      - `created_at` (timestamptz, default now())

  2. Security
    - No RLS policies applied
    - Table remains open for all operations
*/

-- Create orders table only if it doesn't exist
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_number text,
  items jsonb,
  total_amount numeric,
  gst_amount numeric,
  payment_mode text,
  status text,
  deleted_by text,
  deletion_reason text,
  created_at timestamptz DEFAULT now()
);

-- Ensure the table exists and has proper structure (safe to run multiple times)
DO $$
BEGIN
  -- Add columns if they don't exist (for safety in case table exists but is incomplete)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'table_number'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN table_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'items'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN items jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'total_amount'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN total_amount numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'gst_amount'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN gst_amount numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'payment_mode'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN payment_mode text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'status'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN status text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'deleted_by'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN deleted_by text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'deletion_reason'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN deletion_reason text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'created_at'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN created_at timestamptz DEFAULT now();
  END IF;
END $$;