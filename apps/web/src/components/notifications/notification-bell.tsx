'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Bell, X, CheckCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  read?: boolean;
  createdAt: string;
  link?: string;
  actionUrl?: string;
}

const TYPE_ICONS: Record<string, string> = {
  APPLICATION_RECEIVED: '📋',
  APPLICATION_STATUS: '📋',
  application: '📋',
  MESSAGE: '💬',
  message: '💬',
  INTERVIEW_SCHEDULED: '📅',
  INTERVIEW_REMINDER: '📅',
  interview: '📅',
  OFFER_RECEIVED: '🎉',
  offer: '🎉',
  COURSE_ENROLLED: '📚',
  course: '📚',
  SYSTEM_ALERT: '⚙️',
  system: '⚙️',
};

function safeDistanceToNow(dateStr: string) {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return '';
  }
}

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();
  const pathname = usePathname();
  const settingsPath = pathname.startsWith('/recruiter') ? '/recruiter/settings' : pathname.startsWith('/counselor') ? '/counselor/profile' : '/settings';

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ['notifications', 'bell'],
    queryFn: async () => {
      const res = await api.get('/notifications', { params: { limit: 15 } });
      const raw = (res.data as any)?.data ?? res.data;
      return Array.isArray(raw) ? raw : (raw?.notifications ?? raw?.items ?? []);
    },
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  const unreadCount = notifications.filter(n => !(n.isRead ?? n.read)).length;

  const markReadMutation = useMutation({
    // Backend route is PUT /notifications/:id/read
    mutationFn: (id: string) => api.put(`/notifications/${id}/read`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications', 'bell'] }),
  });

  const markAllReadMutation = useMutation({
    // Backend route is PUT /notifications/read-all
    mutationFn: () => api.put('/notifications/read-all', {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications', 'bell'] }),
  });

  const handleNotificationClick = (n: Notification) => {
    if (!(n.isRead ?? n.read)) {
      markReadMutation.mutate(n.id);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => setIsOpen(v => !v)}
        className="relative p-2 rounded-lg transition-colors text-slate-400 hover:text-white"
        style={{ backgroundColor: isOpen ? 'var(--surface-container-high)' : undefined }}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-bold px-1"
            style={{ backgroundColor: '#ef4444', color: '#fff' }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-white/10 shadow-2xl z-50 overflow-hidden"
          style={{ backgroundColor: 'var(--surface-container)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
            <h3 className="font-semibold text-sm font-headline" style={{ color: 'var(--on-surface)' }}>
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>
                  {unreadCount} new
                </span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllReadMutation.mutate()}
                  disabled={markAllReadMutation.isPending}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
                  title="Mark all as read"
                >
                  <CheckCheck size={14} />
                  <span className="hidden sm:inline">Mark all read</span>
                </button>
              )}
              <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-[420px] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2 p-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-14 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-12 text-center">
                <Bell size={28} className="mx-auto text-slate-600 mb-3" />
                <p className="text-sm text-slate-500">You're all caught up!</p>
              </div>
            ) : (
              notifications.map(n => {
                const isRead = n.isRead ?? n.read ?? false;
                const icon = TYPE_ICONS[n.type] ?? '🔔';
                const href = n.actionUrl ?? n.link;
                const content = (
                  <div
                    className={`flex gap-3 px-4 py-3 border-b border-white/5 cursor-pointer transition-colors hover:opacity-90 ${!isRead ? 'border-l-2 border-l-[#00E5FF]' : ''}`}
                    style={{ backgroundColor: isRead ? undefined : 'rgba(0,229,255,0.04)' }}
                    onClick={() => handleNotificationClick(n)}
                  >
                    <span className="text-lg flex-shrink-0 mt-0.5">{icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium leading-snug" style={{ color: 'var(--on-surface)' }}>
                          {n.title}
                        </p>
                        {!isRead && (
                          <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5" style={{ backgroundColor: '#00E5FF' }} />
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-xs text-slate-600 mt-1">{safeDistanceToNow(n.createdAt)}</p>
                    </div>
                  </div>
                );

                return href ? (
                  <Link key={n.id} href={href} onClick={() => setIsOpen(false)}>
                    {content}
                  </Link>
                ) : (
                  <div key={n.id}>{content}</div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-white/5 text-center">
            <Link
              href={settingsPath}
              onClick={() => setIsOpen(false)}
              className="text-xs font-label transition-colors hover:opacity-80"
              style={{ color: 'var(--primary)' }}
            >
              Notification settings →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
