'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, CheckCircle } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const contactMutation = useMutation({
    mutationFn: () => api.post('/contact', { name, email, subject, message }),
    onSuccess: () => {
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    },
    onError: (err: any) => {
      const message = err?.response?.data?.error?.message || 'Failed to send message. Please try again or email us directly.';
      toast.error(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    contactMutation.mutate();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <PageHeader
        title="Get in Touch"
        description="We'd love to hear from you"
      />

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">
            Contact Information
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-white mb-2">Email</h3>
              <a href="mailto:support@example.com" className="text-openhire-primary hover:underline">
                support@example.com
              </a>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2">Office Hours</h3>
              <p className="text-slate-400">
                Monday – Friday: 9 AM – 5 PM PST
                <br />
                Saturday &amp; Sunday: Closed
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2">Response Time</h3>
              <p className="text-slate-400">
                We typically respond within 1 business day.
              </p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Send us a Message</CardTitle>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                <CheckCircle className="w-12 h-12 text-green-500" />
                <p className="font-semibold text-lg">Message Sent!</p>
                <p className="text-slate-400 text-sm">
                  Thanks for reaching out. We'll get back to you within 1 business day.
                </p>
                <Button variant="outline" className="mt-2" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    placeholder="How can we help?"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    placeholder="Your message..."
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>

                {contactMutation.isError && (
                  <p className="text-red-500 text-sm">
                    Something went wrong. Please try again or email us directly at support@example.com.
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={contactMutation.isPending || !name.trim() || !email.trim() || !message.trim()}
                >
                  {contactMutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</>
                  ) : 'Send Message'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
