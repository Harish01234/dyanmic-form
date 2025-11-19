'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { supabase, FormField, Form } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft } from 'lucide-react';
import { FormBuilder } from '@/components/form-builder';

export default function EditFormPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;

  const [admin, setAdmin] = useState<{ id: string; email: string } | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<FormField[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [selectedCertFields, setSelectedCertFields] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const session = getAdminSession();
    if (!session) {
      router.push('/admin/login');
      return;
    }
    setAdmin(session);
    loadForm();
  }, [formId, router]);

  const loadForm = async () => {
    try {
      const { data, error } = await supabase
        .from('forms')
        .select('*')
        .eq('id', formId)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        setError('Form not found');
        setLoading(false);
        return;
      }

      setForm(data);
      setName(data.name);
      setDescription(data.description);
      setFields(data.fields);
      setIsActive(data.is_active);
      setSelectedCertFields(data.certificate_settings?.fields_to_include || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    if (!name.trim()) {
      setError('Form name is required');
      setSaving(false);
      return;
    }

    if (fields.length === 0) {
      setError('Please add at least one field to the form');
      setSaving(false);
      return;
    }

    try {
      const certificateSettings = selectedCertFields.length > 0 ? {
        fields_to_include: selectedCertFields,
        show_completion_date: true,
      } : null;

      const { error: updateError } = await supabase
        .from('forms')
        .update({
          name: name.trim(),
          description: description.trim(),
          fields,
          is_active: isActive,
          certificate_settings: certificateSettings,
        })
        .eq('id', formId);

      if (updateError) throw updateError;

      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error && !form) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <div className="max-w-2xl mx-auto pt-12">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button className="mt-4" onClick={() => router.push('/admin/dashboard')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button variant="ghost" onClick={() => router.push('/admin/dashboard')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Edit Form</h1>
          <p className="text-sm text-slate-600 mt-1">Update your registration form</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Form Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Form Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Web Development Course Registration"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter a brief description of this form"
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is-active"
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
                <Label htmlFor="is-active">Publish form (make it visible to users)</Label>
              </div>
            </CardContent>
          </Card>

          <FormBuilder fields={fields} onChange={setFields} />

          {fields.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Certificate Customization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">
                  Select which fields should be displayed on the certificate. If no fields are selected, only the participant name and course name will appear.
                </p>
                <div className="space-y-3">
                  {fields.map((field) => (
                    <div key={field.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`cert-${field.id}`}
                        checked={selectedCertFields.includes(field.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCertFields([...selectedCertFields, field.id]);
                          } else {
                            setSelectedCertFields(selectedCertFields.filter(id => id !== field.id));
                          }
                        }}
                        className="rounded border-slate-300"
                      />
                      <Label htmlFor={`cert-${field.id}`} className="font-normal cursor-pointer">
                        Include "{field.label}" on certificate
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => router.push('/admin/dashboard')}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
