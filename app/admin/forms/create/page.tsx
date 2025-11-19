'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { supabase, FormField } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft } from 'lucide-react';
import { FormBuilder } from '@/components/form-builder';

export default function CreateFormPage() {
  const [admin, setAdmin] = useState<{ id: string; email: string } | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<FormField[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [selectedCertFields, setSelectedCertFields] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const session = getAdminSession();
    if (!session) {
      router.push('/admin/login');
      return;
    }
    setAdmin(session);
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name.trim()) {
      setError('Form name is required');
      setLoading(false);
      return;
    }

    if (fields.length === 0) {
      setError('Please add at least one field to the form');
      setLoading(false);
      return;
    }

    try {
      const certificateSettings = selectedCertFields.length > 0 ? {
        fields_to_include: selectedCertFields,
        show_completion_date: true,
      } : null;

      const { error: insertError } = await supabase.from('forms').insert({
        name: name.trim(),
        description: description.trim(),
        fields,
        is_active: isActive,
        created_by: admin?.id,
        certificate_settings: certificateSettings,
      });

      if (insertError) throw insertError;

      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (!admin) {
    return null;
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
          <h1 className="text-2xl font-bold text-slate-900">Create New Form</h1>
          <p className="text-sm text-slate-600 mt-1">Build a custom registration form with dynamic fields</p>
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
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Form'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
