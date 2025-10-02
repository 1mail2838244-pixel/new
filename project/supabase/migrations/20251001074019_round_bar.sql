/*
  # Create orders table for real-time order tracking

  1. New Tables
    - `orders`
      - `id` (uuid, primary key)
      - `table_number` (text)
      - `items` (jsonb, for storing ordered items)
      - `total_amount` (numeric)
      - `gst_amount` (numeric)
      - `payment_mode` (text)
      - `status` (text, e.g. "active", "deleted")
      - `deleted_by` (text)
      - `deletion_reason` (text)
      - `created_at` (timestamp with time zone)

  2. Security
    - Enable RLS on `orders` table
    - Add policies for authenticated users to manage orders
    - Add policy for public read access to active orders
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_number text,
  items jsonb,
  total_amount numeric,
  gst_amount numeric,
  payment_mode text,
  status text DEFAULT 'active',
  deleted_by text,
  deletion_reason text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read all orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert orders"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update orders"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to delete orders"
  ON orders
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Allow public read access to active orders"
  ON orders
  FOR SELECT
  TO public
  USING (status = 'active');