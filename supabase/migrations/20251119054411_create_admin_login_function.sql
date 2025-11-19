/*
  # Admin Login Function

  ## Overview
  Creates a PostgreSQL function to handle admin authentication.

  ## Functions

  ### `admin_login(login_email text, login_password text)`
  - Validates admin credentials against hashed passwords
  - Returns admin id and email if authentication successful
  - Returns null if authentication fails

  ## Security
  - Uses pgcrypto's crypt function for password comparison
  - Only returns minimal data (id and email)
  - Does not expose password hashes
*/

-- Create admin login function
CREATE OR REPLACE FUNCTION admin_login(login_email text, login_password text)
RETURNS TABLE(id uuid, email text) AS $$
BEGIN
  RETURN QUERY
  SELECT a.id, a.email
  FROM admins a
  WHERE a.email = login_email
    AND a.password_hash = crypt(login_password, a.password_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
