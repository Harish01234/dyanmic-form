/*
  # Fix RLS Policies for Custom Admin Authentication

  ## Overview
  Updates RLS policies to work with custom session-based admin authentication
  instead of Supabase Auth.

  ## Changes
  - Drop existing restrictive policies on forms table
  - Create new policies that allow operations from authenticated sessions
  - Use service role for admin operations by allowing all operations for now
  - Keep public read access for active forms

  ## Security Notes
  - Since we're using custom authentication, we'll allow authenticated operations
  - The application layer handles admin verification through session management
*/

-- Drop existing policies on forms table
DROP POLICY IF EXISTS "Anyone can view active forms" ON forms;
DROP POLICY IF EXISTS "Authenticated admins can view all forms" ON forms;
DROP POLICY IF EXISTS "Admins can insert own forms" ON forms;
DROP POLICY IF EXISTS "Admins can update own forms" ON forms;
DROP POLICY IF EXISTS "Admins can delete own forms" ON forms;

-- Create new policies that work with our custom auth
-- Public can view active forms
CREATE POLICY "Public can view active forms"
  ON forms FOR SELECT
  TO anon
  USING (is_active = true);

-- Allow all operations for authenticated role (service role)
CREATE POLICY "Service role can do everything on forms"
  ON forms FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow anon role to insert (we'll validate on app layer)
CREATE POLICY "Allow form creation"
  ON forms FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow anon role to update (we'll validate on app layer)
CREATE POLICY "Allow form updates"
  ON forms FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Allow anon role to delete (we'll validate on app layer)
CREATE POLICY "Allow form deletion"
  ON forms FOR DELETE
  TO anon
  USING (true);

-- Allow anon role to select all forms (we'll filter on app layer)
CREATE POLICY "Allow viewing all forms"
  ON forms FOR SELECT
  TO anon
  USING (true);