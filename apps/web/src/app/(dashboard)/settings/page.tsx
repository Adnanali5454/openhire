'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { Bell, Lock, Eye, CreditCard, Trash2, Loader2 } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api, authApi, notificationsApi, subscriptionApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

// UI toggle → backend NotificationType
const NOTIF_TYPE_MAP: Record<string, string> = {
  applicationStatus: 'APPLICATION_STATUS_CHANGED',
  interviews: 'INTERVIEW_SCHEDULED',
  messages: 'MESSAGE_RECEIVED',
  jobMatches: 'JOB_MATCH',
};

export default function SettingsPage() {
  const { logout } = useAuth();
  const router = useRouter();

  // ── Two-factor authentication ──
  const [twoFaSetup, setTwoFaSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [twoFaBusy, setTwoFaBusy] = useState(false);
  const { data: twoFaStatus, refetch: refetch2fa } = useQuery({
    queryKey: ['2fa-status'],
    queryFn: () => authApi.twoFaStatus().then((r: any) => r.data?.data ?? r.data).catch(() => ({ enabled: false })),
    staleTime: 60_000,
  });
  const twoFaEnabled = (twoFaStatus as any)?.enabled === true;
  const startEnable2fa = async () => {
    setTwoFaBusy(true);
    try { const res = await authApi.enable2fa(); setTwoFaSetup((res.data as any).data); }
    catch (e: any) { toast.error(e?.response?.data?.error?.message ?? 'Could not start 2FA setup.'); }
    finally { setTwoFaBusy(false); }
  };
  const confirmEnable2fa = async () => {
    if (twoFaCode.trim().length < 6) { toast.error('Enter the 6-digit code from your app.'); return; }
    setTwoFaBusy(true);
    try {
      await authApi.verify2fa(twoFaCode.trim());
      toast.success('Two-factor authentication enabled.');
      setTwoFaSetup(null); setTwoFaCode('');
      await refetch2fa();
    } catch (e: any) { toast.error(e?.response?.data?.error?.message ?? 'Invalid code.'); }
    finally { setTwoFaBusy(false); }
  };
  const disable2fa = async () => {
    const code = window.prompt('Enter a current 6-digit code to disable 2FA:');
    if (code === null) return;
    setTwoFaBusy(true);
    try {
      await authApi.disable2fa(code || undefined);
      toast.success('Two-factor authentication disabled.');
      await refetch2fa();
    } catch (e: any) { toast.error(e?.response?.data?.error?.message ?? 'Could not disable 2FA.'); }
    finally { setTwoFaBusy(false); }
  };

  const [notifications, setNotifications] = useState({
    applicationStatus: true,
    interviews: true,
    messages: true,
    jobMatches: true,
  });

  // Hydrate notification toggles from the backend (array of per-type prefs)
  useQuery({
    queryKey: ['notification-preferences'],
    queryFn: async () => {
      const res = await notificationsApi.getPreferences();
      const rows: any[] = (res.data as any)?.data ?? [];
      const byType: Record<string, any> = {};
      for (const r of rows) byType[r.type] = r;
      setNotifications((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(NOTIF_TYPE_MAP)) {
          const row = byType[NOTIF_TYPE_MAP[key]];
          if (row) (next as any)[key] = row.inApp !== false;
        }
        return next;
      });
      return rows;
    },
    staleTime: 60_000,
  });

  // Real current subscription for the Billing tab
  const { data: subscription } = useQuery({
    queryKey: ['current-subscription'],
    queryFn: () => subscriptionApi.getCurrent().then((r: any) => r.data?.data ?? r.data).catch(() => null),
    retry: false,
    staleTime: 60_000,
  });
  const planName = (subscription as any)?.plan?.name ?? (subscription as any)?.tier ?? 'Free';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const visibilityMap: Record<string, string> = {
    'Recruiters only': 'RECRUITERS_ONLY',
    'Public': 'PUBLIC',
    'Private': 'PRIVATE',
  };
  const [visibilityOption, setVisibilityOption] = useState('Recruiters only');

  const [deleteConfirm, setDeleteConfirm] = useState(false);

  // Update password
  const passwordMutation = useMutation({
    mutationFn: () => api.post('/auth/change-password', { currentPassword, newPassword }),
    onSuccess: () => {
      toast.success('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? err?.response?.data?.error?.message ?? 'Failed to update password.');
    },
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    passwordMutation.mutate();
  };

  // Save notification preferences — backend expects an array of per-type prefs
  const notificationsMutation = useMutation({
    mutationFn: () => {
      const payload = Object.entries(NOTIF_TYPE_MAP).map(([key, type]) => ({
        type,
        inApp: (notifications as any)[key],
      }));
      return api.put('/notifications/preferences', payload);
    },
    onSuccess: () => toast.success('Notification preferences saved.'),
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? err?.response?.data?.message ?? 'Failed to save preferences.'),
  });

  // Save privacy / visibility
  const privacyMutation = useMutation({
    mutationFn: () => api.put('/profile', { visibility: visibilityMap[visibilityOption] || 'RECRUITERS_ONLY' }),
    onSuccess: () => toast.success('Privacy settings saved.'),
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? err?.response?.data?.message ?? 'Failed to save privacy settings.'),
  });

  // Delete account — contact support for now (destructive, requires backend implementation)
  const deleteMutation = useMutation({
    mutationFn: async () => {
      // Account deletion requires admin confirmation — direct to support email
      throw new Error('please_contact_support');
    },
    onSuccess: async () => {
      toast.success('Account deleted.');
      await logout();
      router.push('/');
    },
    onError: (err: any) => {
      if (err?.message === 'please_contact_support') {
        toast.error('To delete your account, please email support@example.com.');
      } else {
        toast.error(err?.response?.data?.message ?? 'Failed to delete account.');
      }
    },
  });

  // Sign out
  const handleSignOut = async () => {
    try { await logout(); } catch {}
    router.push('/sign-in');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account and preferences"
      />

      <Tabs defaultValue="account" className="space-y-4">
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        {/* Account */}
        <TabsContent value="account">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Change Password
                </CardTitle>
                <CardDescription>Update your password regularly to keep your account secure</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <Label>Current Password</Label>
                    <Input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                    />
                  </div>
                  <div>
                    <Label>New Password</Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                    />
                  </div>
                  <div>
                    <Label>Confirm New Password</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                    />
                  </div>
                  <Button type="submit" disabled={passwordMutation.isPending}>
                    {passwordMutation.isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Updating…</>
                    ) : 'Update Password'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Two-Factor Authentication
                  <Badge variant={twoFaEnabled ? 'success' : 'secondary'}>{twoFaEnabled ? 'Enabled' : 'Disabled'}</Badge>
                </CardTitle>
                <CardDescription>Add an extra layer of security with an authenticator app</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {twoFaEnabled ? (
                  <>
                    <p className="text-sm text-slate-400">Two-factor authentication is active on your account.</p>
                    <Button variant="outline" onClick={disable2fa} disabled={twoFaBusy}>Disable 2FA</Button>
                  </>
                ) : twoFaSetup ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-400">
                      In your authenticator app (Google Authenticator, Authy, 1Password…), add a new account and enter this setup key:
                    </p>
                    <code className="block text-sm tracking-wider break-all rounded-lg px-3 py-2" style={{ backgroundColor: '#0a0e14', color: '#00E5FF' }}>
                      {twoFaSetup.secret}
                    </code>
                    <div>
                      <Label>Enter the 6-digit code to confirm</Label>
                      <Input
                        value={twoFaCode}
                        onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="123456"
                        inputMode="numeric"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={confirmEnable2fa} disabled={twoFaBusy}>
                        {twoFaBusy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying…</> : 'Confirm & Enable'}
                      </Button>
                      <Button variant="outline" onClick={() => { setTwoFaSetup(null); setTwoFaCode(''); }}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-slate-400">Protect your account with a time-based one-time code on sign-in.</p>
                    <Button variant="outline" onClick={startEnable2fa} disabled={twoFaBusy}>
                      {twoFaBusy ? 'Starting…' : 'Enable 2FA'}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(notifications).map(([key, enabled]) => (
                <label
                  key={key}
                  className="flex items-center justify-between p-3 border border-openhire-border rounded-lg cursor-pointer"
                >
                  <span className="font-medium text-openhire-dark capitalize">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() =>
                      setNotifications((prev) => ({ ...prev, [key]: !enabled }))
                    }
                    className="w-4 h-4"
                  />
                </label>
              ))}
              <Button
                onClick={() => notificationsMutation.mutate()}
                disabled={notificationsMutation.isPending}
              >
                {notificationsMutation.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</>
                ) : 'Save Preferences'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy */}
        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Profile Visibility
              </CardTitle>
              <CardDescription>Control who can see your profile</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {['Public - Visible to all', 'Recruiters only', 'Private - Not visible'].map((option) => (
                <label key={option} className="flex items-center gap-2 p-3 border border-openhire-border rounded-lg cursor-pointer">
                  <input
                    type="radio"
                    name="visibility"
                    checked={visibilityOption === option}
                    onChange={() => setVisibilityOption(option)}
                    className="w-4 h-4"
                  />
                  <span>{option}</span>
                </label>
              ))}
              <Button
                onClick={() => privacyMutation.mutate()}
                disabled={privacyMutation.isPending}
              >
                {privacyMutation.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</>
                ) : 'Save Changes'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing */}
        <TabsContent value="billing">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Subscription
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Badge variant="success">{planName} Plan</Badge>
                <p className="text-sm text-gray-600 mt-2">
                  {String(planName).toLowerCase() === 'free'
                    ? 'Upgrade to Premium for unlimited applications and AI features'
                    : 'Manage your subscription, invoices and payment method.'}
                </p>
              </div>
              {String(planName).toLowerCase() === 'free' ? (
                <Button onClick={() => router.push('/pricing')}>Upgrade to Premium</Button>
              ) : (
                <Button
                  onClick={async () => {
                    try {
                      const res = await subscriptionApi.createPortal();
                      const url = (res.data as any)?.data?.url ?? (res.data as any)?.url;
                      if (url) window.location.href = url;
                      else router.push('/pricing');
                    } catch {
                      toast.error('Could not open the billing portal. Please try again.');
                    }
                  }}
                >
                  Manage Billing
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <Trash2 className="h-5 w-5" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" onClick={handleSignOut}>
            Sign Out
          </Button>

          {!deleteConfirm ? (
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => setDeleteConfirm(true)}
            >
              Delete Account
            </Button>
          ) : (
            <div className="space-y-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <p className="text-sm font-medium text-red-400">
                Account deletion requires verification by our support team.
              </p>
              <p className="text-xs text-slate-400">
                To protect your data and ensure a smooth process, please email us at{' '}
                <a href="mailto:support@example.com" className="text-[#00E5FF] hover:underline font-medium">support@example.com</a>{' '}
                from your registered email address. We'll process your request within 48 hours.
              </p>
              <div className="flex gap-2">
                <a
                  href="mailto:support@example.com?subject=Account%20Deletion%20Request"
                  className="flex-1 text-center py-2 px-4 text-sm rounded-lg font-medium bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                >
                  Email Support
                </a>
                <Button variant="outline" onClick={() => setDeleteConfirm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
