/*
  # Create Menu Management Tables

  1. New Tables
    - `menu_categories`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `created_at` (timestamp)
    - `menu_items`
      - `id` (uuid, primary key)
      - `name` (text)
      - `price` (decimal)
      - `category_id` (uuid, foreign key to menu_categories)
      - `gst_applicable` (boolean, default true)
      - `created_at` (timestamp)
      - `is_active` (boolean, default true)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to read and manage menu data
*/

-- Create menu_categories table
CREATE TABLE IF NOT EXISTS menu_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create menu_items table
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price decimal(10,2) NOT NULL,
  category_id uuid REFERENCES menu_categories(id) ON DELETE CASCADE,
  gst_applicable boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  is_active boolean DEFAULT true
);

-- Enable Row Level Security
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- Create policies for menu_categories
CREATE POLICY "Allow authenticated users to read menu categories"
  ON menu_categories
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert menu categories"
  ON menu_categories
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update menu categories"
  ON menu_categories
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to delete menu categories"
  ON menu_categories
  FOR DELETE
  TO authenticated
  USING (true);

-- Create policies for menu_items
CREATE POLICY "Allow authenticated users to read active menu items"
  ON menu_items
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Allow authenticated users to read all menu items"
  ON menu_items
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert menu items"
  ON menu_items
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update menu items"
  ON menu_items
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to delete menu items"
  ON menu_items
  FOR DELETE
  TO authenticated
  USING (true);

-- Insert initial categories
INSERT INTO menu_categories (name) VALUES 
  ('Beverages'),
  ('Burgers'),
  ('Pizza'),
  ('Sides'),
  ('Sandwiches')
ON CONFLICT (name) DO NOTHING;

-- Insert initial menu items
INSERT INTO menu_items (name, price, category_id, gst_applicable, is_active)
SELECT 
  'Hot Coffee', 100.00, c.id, true, true
FROM menu_categories c WHERE c.name = 'Beverages'
ON CONFLICT DO NOTHING;

INSERT INTO menu_items (name, price, category_id, gst_applicable, is_active)
SELECT 
  'Coffee Flavour', 20.00, c.id, true, true
FROM menu_categories c WHERE c.name = 'Beverages'
ON CONFLICT DO NOTHING;

INSERT INTO menu_items (name, price, category_id, gst_applicable, is_active)
SELECT 
  'Tea', 30.00, c.id, true, true
FROM menu_categories c WHERE c.name = 'Beverages'
ON CONFLICT DO NOTHING;

-- Insert some additional items from the existing demo data
INSERT INTO menu_items (name, price, category_id, gst_applicable, is_active)
SELECT 
  'Paneer Tikka Burger', 120.00, c.id, true, true
FROM menu_categories c WHERE c.name = 'Burgers'
ON CONFLICT DO NOTHING;

INSERT INTO menu_items (name, price, category_id, gst_applicable, is_active)
SELECT 
  'Margherita Pizza', 150.00, c.id, true, true
FROM menu_categories c WHERE c.name = 'Pizza'
ON CONFLICT DO NOTHING;

INSERT INTO menu_items (name, price, category_id, gst_applicable, is_active)
SELECT 
  'French Fries', 80.00, c.id, true, true
FROM menu_categories c WHERE c.name = 'Sides'
ON CONFLICT DO NOTHING;

INSERT INTO menu_items (name, price, category_id, gst_applicable, is_active)
SELECT 
  'Veg Cheese Sandwich', 100.00, c.id, true, true
FROM menu_categories c WHERE c.name = 'Sandwiches'
ON CONFLICT DO NOTHING;