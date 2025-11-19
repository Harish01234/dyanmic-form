/*
  # Fix RLS Policies for Submissions Table

  ## Overview
  Updates RLS policies on submissions table to work with custom admin authentication.

  ## Changes
  - Add policies to allow anon role to view and update submissions
  - This enables admin operations through the application layer
*/

-- Allow anon role to select submissions (we'll filter on app layer)
CREATE POLICY "Allow viewing submissions"
  ON submissions FOR SELECT
  TO anon
  USING (true);

-- Allow anon role to update submissions (for certificate generation)
CREATE POLICY "Allow updating submissions"
  ON submissions FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);