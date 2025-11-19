/*
  # Add Certificate Settings to Forms

  ## Overview
  Adds a new column to the forms table to store customizable certificate settings.

  ## Changes
  - Add `certificate_settings` JSONB column to forms table
  - Store settings like which fields to include in the certificate
  - Default to null (uses default certificate template)

  ## Certificate Settings Structure
  {
    "fields_to_include": ["field_id_1", "field_id_2"],
    "show_completion_date": true,
    "custom_text": "optional custom text"
  }
*/

-- Add certificate_settings column to forms table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'forms' AND column_name = 'certificate_settings'
  ) THEN
    ALTER TABLE forms ADD COLUMN certificate_settings jsonb DEFAULT NULL;
  END IF;
END $$;