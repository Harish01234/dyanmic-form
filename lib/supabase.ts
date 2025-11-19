import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type FormField = {
  id: string;
  type: 'text' | 'email' | 'textarea' | 'select' | 'radio' | 'checkbox';
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
};

export type Form = {
  id: string;
  name: string;
  description: string;
  fields: FormField[];
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  certificate_settings?: {
    fields_to_include: string[];
    show_completion_date: boolean;
  } | null;
};

export type Submission = {
  id: string;
  form_id: string;
  data: Record<string, any>;
  certificate_generated: boolean;
  submitted_at: string;
};

export type Admin = {
  id: string;
  email: string;
  created_at: string;
};
