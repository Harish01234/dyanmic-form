import { supabase } from './supabase';

export async function adminLogin(email: string, password: string) {
  const { data, error } = await supabase.rpc('admin_login', {
    login_email: email,
    login_password: password
  });

  if (error) throw error;
  return data;
}

export function setAdminSession(adminId: string, email: string) {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('admin_id', adminId);
    sessionStorage.setItem('admin_email', email);
  }
}

export function getAdminSession() {
  if (typeof window !== 'undefined') {
    const adminId = sessionStorage.getItem('admin_id');
    const adminEmail = sessionStorage.getItem('admin_email');

    if (adminId && adminEmail) {
      return { id: adminId, email: adminEmail };
    }
  }
  return null;
}

export function clearAdminSession() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('admin_id');
    sessionStorage.removeItem('admin_email');
  }
}

export function isAdminLoggedIn() {
  return getAdminSession() !== null;
}
