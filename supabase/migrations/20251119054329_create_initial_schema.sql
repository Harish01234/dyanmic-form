/*
  # Initial Schema for Dynamic Registration System

  ## Overview
  Creates the database schema for a dynamic form registration system with admin management capabilities.

  ## New Tables

  ### 1. `admins`
  Stores admin user credentials for authentication.
  - `id` (uuid, primary key) - Unique identifier
  - `email` (text, unique) - Admin email address
  - `password_hash` (text) - Hashed password using bcrypt
  - `created_at` (timestamptz) - Account creation timestamp

  ### 2. `forms`
  Stores dynamic form definitions created by admins.
  - `id` (uuid, primary key) - Unique form identifier
  - `name` (text) - Form display name (e.g., "Web Development Course")
  - `description` (text, optional) - Form description
  - `fields` (jsonb) - Array of field definitions with type, label, options, etc.
  - `is_active` (boolean) - Whether the form is published/active
  - `created_by` (uuid) - Reference to admin who created the form
  - `created_at` (timestamptz) - Form creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. `submissions`
  Stores user form submissions.
  - `id` (uuid, primary key) - Unique submission identifier
  - `form_id` (uuid) - Reference to the form
  - `data` (jsonb) - Submitted form data
  - `certificate_generated` (boolean) - Whether certificate was generated
  - `submitted_at` (timestamptz) - Submission timestamp

  ## Security
  - Enable RLS on all tables
  - Admins can manage their own forms and view submissions
  - Public users can view active forms and create submissions
  - Only authenticated admins can access admin data

  ## Notes
  - Initial admin account (admin@test.com) will be created with password: 123456
  - Password is hashed using pgcrypto extension
*/

-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create forms table
CREATE TABLE IF NOT EXISTS forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES admins(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id uuid REFERENCES forms(id) ON DELETE CASCADE NOT NULL,
  data jsonb NOT NULL,
  certificate_generated boolean DEFAULT false,
  submitted_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for admins table
CREATE POLICY "Admins can view own data"
  ON admins FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- RLS Policies for forms table
CREATE POLICY "Anyone can view active forms"
  ON forms FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "Authenticated admins can view all forms"
  ON forms FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert own forms"
  ON forms FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Admins can update own forms"
  ON forms FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Admins can delete own forms"
  ON forms FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- RLS Policies for submissions table
CREATE POLICY "Anyone can create submissions"
  ON submissions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated admins can view all submissions"
  ON submissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated admins can update submissions"
  ON submissions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert default admin user (admin@test.com with password: 123456)
INSERT INTO admins (email, password_hash)
VALUES ('admin@test.com', crypt('123456', gen_salt('bf')))
ON CONFLICT (email) DO NOTHING;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add trigger to forms table
DROP TRIGGER IF EXISTS update_forms_updated_at ON forms;
CREATE TRIGGER update_forms_updated_at
  BEFORE UPDATE ON forms
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();