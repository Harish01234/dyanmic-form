'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase, Form } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { DynamicFormRenderer } from '@/components/dynamic-form-renderer';

export default function RegisterPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;

  const [form, setForm] = useState<Form | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [certificateUrl, setCertificateUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadForm();
  }, [formId]);

  const loadForm = async () => {
    try {
      const { data, error } = await supabase
        .from('forms')
        .select('*')
        .eq('id', formId)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        setError('Form not found or is no longer active');
        setLoading(false);
        return;
      }

      setForm(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (fieldId: string, value: any) => {
    setValues({ ...values, [fieldId]: value });
    if (errors[fieldId]) {
      setErrors({ ...errors, [fieldId]: '' });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    form?.fields.forEach((field) => {
      if (field.required) {
        const value = values[field.id];
        if (!value || (Array.isArray(value) && value.length === 0)) {
          newErrors[field.id] = `${field.label} is required`;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      setError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);

    try {
      const submissionData: Record<string, any> = {};
      form?.fields.forEach((field) => {
        submissionData[field.label] = values[field.id];
      });

      const { data: submission, error: insertError } = await supabase
        .from('submissions')
        .insert({
          form_id: formId,
          data: submissionData,
          certificate_generated: false,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const certUrl = await generateCertificate(submission.id, submissionData);
      setCertificateUrl(certUrl);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  const generateCertificate = async (submissionId: string, data: Record<string, any>) => {
    const userName = data['Name'] || data['Full Name'] || data['Your Name'] || 'Participant';
    const courseName = form?.name || 'Course';

    const additionalFields: { label: string; value: any }[] = [];
    if (form?.certificate_settings?.fields_to_include) {
      form.certificate_settings.fields_to_include.forEach((fieldId: string) => {
        const field = form.fields.find(f => f.id === fieldId);
        if (field && values[fieldId]) {
          additionalFields.push({
            label: field.label,
            value: values[fieldId]
          });
        }
      });
    }

    const response = await fetch('/api/generate-certificate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submissionId,
        userName,
        courseName,
        completionDate: new Date().toLocaleDateString(),
        formId,
        additionalFields: additionalFields.length > 0 ? additionalFields : undefined,
      }),
    });

    if (!response.ok) throw new Error('Failed to generate certificate');

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    return url;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading form...</p>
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
          <Button className="mt-4" onClick={() => router.push('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-slate-100 p-4">
        <div className="max-w-2xl mx-auto pt-12">
          <Card className="text-center shadow-lg">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-green-100 rounded-full">
                  <CheckCircle2 className="w-12 h-12 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-2xl">Registration Complete!</CardTitle>
              <CardDescription>
                Thank you for registering for {form?.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-lg">
                <p className="text-sm text-slate-600 mb-4">
                  Your registration has been successfully submitted. Your personalized certificate is ready!
                </p>
                {certificateUrl && (
                  <Button asChild className="w-full">
                    <a href={certificateUrl} download={`${form?.name}-Certificate.pdf`}>
                      Download Your Certificate
                    </a>
                  </Button>
                )}
              </div>
              <Button variant="outline" onClick={() => router.push('/')} className="w-full">
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-3xl mx-auto py-8">
        <Button variant="ghost" onClick={() => router.push('/')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Forms
        </Button>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">{form?.name}</CardTitle>
            <CardDescription>{form?.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {form && (
                <DynamicFormRenderer
                  fields={form.fields}
                  values={values}
                  onChange={handleFieldChange}
                  errors={errors}
                />
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-4 pt-4">
                <Button type="button" variant="outline" onClick={() => router.push('/')} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? 'Submitting...' : 'Submit Registration'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
