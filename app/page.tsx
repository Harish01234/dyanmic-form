'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Form } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, ArrowRight, Shield } from 'lucide-react';

export default function Home() {
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadActiveForms();
  }, []);

  const loadActiveForms = async () => {
    try {
      const { data, error } = await supabase
        .from('forms')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setForms(data || []);
    } catch (err) {
      console.error('Error loading forms:', err);
    } finally {
      setLoading(false);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-slate-900 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">Course Registration Portal</h1>
            </div>
            <Button variant="outline" onClick={() => router.push('/admin/login')}>
              <Shield className="w-4 h-4 mr-2" />
              Admin Login
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Welcome to Our Registration Portal
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Choose from our available courses and complete your registration to receive a personalized certificate
          </p>
        </div>

        {forms.length === 0 ? (
          <Card className="text-center py-16 max-w-2xl mx-auto">
            <CardContent>
              <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No Active Registrations</h3>
              <p className="text-slate-600">
                There are currently no registration forms available. Please check back later.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {forms.map((form) => (
              <Card
                key={form.id}
                className="hover:shadow-xl transition-all duration-300 border-2 hover:border-slate-300 cursor-pointer group"
                onClick={() => router.push(`/register/${form.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      Available
                    </Badge>
                    <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-slate-900 transition-colors">
                      <FileText className="w-5 h-5 text-slate-600 group-hover:text-white transition-colors" />
                    </div>
                  </div>
                  <CardTitle className="text-xl group-hover:text-slate-900 transition-colors">
                    {form.name}
                  </CardTitle>
                  <CardDescription className="min-h-[3rem] mt-2">
                    {form.description || 'Complete this registration form to enroll and receive your certificate.'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-sm text-slate-600">
                      <span className="font-medium">Fields to complete:</span>
                      <span className="ml-2">{form.fields.length}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-600">
                      <span className="font-medium">Certificate:</span>
                      <span className="ml-2">Yes, upon completion</span>
                    </div>
                  </div>
                  <Button className="w-full group-hover:bg-slate-900 transition-colors">
                    Register Now
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-slate-600 text-sm">
            Secure registration portal with instant certificate generation
          </p>
        </div>
      </footer>
    </div>
  );
}
