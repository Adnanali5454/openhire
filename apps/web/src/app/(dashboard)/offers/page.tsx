'use client';

import React, { useState, useCallback } from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle, Loader2, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { offersApi } from '@/lib/api';
import { toast } from 'sonner';

const GRADIENTS = [
  'from-blue-500 to-blue-700',
  'from-purple-500 to-purple-800',
  'from-red-500 to-pink-600',
  'from-orange-400 to-red-500',
  'from-teal-400 to-cyan-600',
  'from-green-500 to-emerald-700',
];

function formatExpiry(dateStr: string) {
  const d = new Date(dateStr);
  const diff = Math.floor((d.getTime() - Date.now()) / 86400000);
  if (diff < 0) return 'Expired';
  if (diff === 0) return 'Expires today';
  if (diff === 1) return 'Expires tomorrow';
  return `Expires ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

function formatCurrency(amount: number | null | undefined) {
  if (amount == null) return null;
  return `$${amount.toLocaleString()}`;
}

function OfferSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-32 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-24 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      </div>
      <div className="h-20 w-full rounded-xl mb-4" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="flex gap-2">
        <div className="h-10 flex-1 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-10 flex-1 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

function ConfirmModal({ open, title, message, confirmLabel, variant, onConfirm, onCancel }: {
  open: boolean; title: string; message: string; confirmLabel: string; variant: 'accept' | 'reject'; onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  const isAccept = variant === 'accept';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onCancel}>
      <div className="w-full max-w-sm rounded-2xl border border-white/10 p-6 mx-4" style={{ backgroundColor: 'var(--surface-container)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold font-headline" style={{ color: 'var(--on-surface)' }}>{title}</h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-white" aria-label="Close"><X size={16} /></button>
        </div>
        <p className="text-sm text-slate-400 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2 text-sm rounded-xl text-slate-400 hover:text-white" style={{ backgroundColor: 'var(--surface-container-high)' }}>Cancel</button>
          <button onClick={onConfirm} className={`flex-1 py-2 text-sm rounded-xl font-bold ${isAccept ? 'bg-green-500 text-white' : 'bg-red-500 text-white'} hover:opacity-90`}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export default function OffersPage() {
  const queryClient = useQueryClient();
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{ id: string; type: 'accept' | 'reject' } | null>(null);

  const { data: activeOffersData, isLoading: loadingActive } = useQuery({
    queryKey: ['offers', 'active'],
    queryFn: () => offersApi.getOffers({ status: 'SENT' }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.offers ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const { data: pastOffersData, isLoading: loadingPast } = useQuery({
    queryKey: ['offers', 'past'],
    queryFn: () => offersApi.getOffers({ status: 'ACCEPTED,DECLINED' }).then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.offers ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const acceptMutation = useMutation({
    mutationFn: (id: string) => offersApi.respondToOffer(id, 'ACCEPTED'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offers'] });
      setActionLoading(null);
      toast.success('Offer accepted successfully!');
    },
    onError: (err: any) => { setActionLoading(null); toast.error(err?.response?.data?.message ?? 'Failed to process offer'); },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => offersApi.respondToOffer(id, 'DECLINED'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offers'] });
      setActionLoading(null);
      toast.success('Offer declined.');
    },
    onError: (err: any) => { setActionLoading(null); toast.error(err?.response?.data?.message ?? 'Failed to process offer'); },
  });

  const handleAccept = (id: string) => setConfirmDialog({ id, type: 'accept' });
  const handleReject = (id: string) => setConfirmDialog({ id, type: 'reject' });

  const executeConfirm = useCallback(() => {
    if (!confirmDialog) return;
    const { id, type } = confirmDialog;
    setActionLoading(`${type}-${id}`);
    if (type === 'accept') acceptMutation.mutate(id);
    else rejectMutation.mutate(id);
    setConfirmDialog(null);
  }, [confirmDialog, acceptMutation, rejectMutation]);

  const activeOffers: any[] = Array.isArray(activeOffersData) ? activeOffersData : [];
  const pastOffers: any[] = Array.isArray(pastOffersData) ? pastOffersData : [];

  return (
    <div className="p-4 md:p-8">
      <ConfirmModal
        open={!!confirmDialog}
        title={confirmDialog?.type === 'accept' ? 'Accept Offer' : 'Decline Offer'}
        message={confirmDialog?.type === 'accept' ? 'Are you sure you want to accept this offer? This action cannot be undone.' : 'Are you sure you want to decline this offer? This action cannot be undone.'}
        confirmLabel={confirmDialog?.type === 'accept' ? 'Accept' : 'Decline'}
        variant={confirmDialog?.type ?? 'accept'}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Offers</h2>
        <p className="text-slate-400 text-sm mt-1">
          Review, compare, and decide on your offers
          {!loadingActive && (
            <> · <span style={{ color: 'var(--primary)' }}>
              {activeOffers.length} {activeOffers.length === 1 ? 'active offer' : 'active offers'}
            </span></>
          )}
        </p>
      </div>

      {/* Active Offers */}
      <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Active Offers</h3>

      {loadingActive ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <OfferSkeleton />
          <OfferSkeleton />
        </div>
      ) : activeOffers.length === 0 ? (
        <div
          className="rounded-2xl p-10 border border-white/5 text-center mb-8"
          style={{ backgroundColor: 'var(--surface-container)' }}
        >
          <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
          <p className="text-slate-400 text-sm">No active offers at this time.</p>
          <p className="text-xs text-slate-500 mt-1">Offers extended by recruiters will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          {activeOffers.map((offer: any, idx: number) => {
            const company = offer.application?.job?.company?.name ?? 'Company';
            const role = offer.application?.job?.title ?? 'Role';
            const initial = company[0]?.toUpperCase() ?? 'C';
            const gradient = GRADIENTS[idx % GRADIENTS.length];
            const isExpiringSoon = offer.expiresAt && new Date(offer.expiresAt).getTime() - Date.now() < 86400000 * 3;
            const isAcceptLoading = actionLoading === `accept-${offer.id}`;
            const isRejectLoading = actionLoading === `reject-${offer.id}`;

            return (
              <div
                key={offer.id}
                className="rounded-2xl p-5 border transition-colors"
                style={{
                  backgroundColor: 'var(--surface-container)',
                  borderColor: isExpiringSoon ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.05)',
                }}
              >
                {/* Company + role */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-lg`}>
                      {initial}
                    </div>
                    <div>
                      <p className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>{company}</p>
                      <p className="text-sm text-slate-400">{role}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full font-label text-yellow-400 bg-yellow-400/10">
                    Pending Decision
                  </span>
                </div>

                {/* Comp details */}
                <div
                  className="rounded-xl p-4 mb-4"
                  style={{ backgroundColor: 'var(--surface-container-high)' }}
                >
                  {offer.baseSalary && (
                    <p className="text-2xl font-bold font-headline mb-3 text-green-400">
                      {formatCurrency(offer.baseSalary)}
                      <span className="text-sm font-normal text-slate-400 ml-2">base salary</span>
                    </p>
                  )}
                  <div className="space-y-1.5">
                    {offer.baseSalary && (
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Base Salary</span>
                        <span style={{ color: 'var(--on-surface)' }}>{formatCurrency(offer.baseSalary)}</span>
                      </div>
                    )}
                    {offer.bonusAmount && (
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Bonus</span>
                        <span style={{ color: 'var(--on-surface)' }}>{formatCurrency(offer.bonusAmount)}</span>
                      </div>
                    )}
                    {offer.equityAmount && (
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Equity</span>
                        <span style={{ color: 'var(--on-surface)' }}>{formatCurrency(offer.equityAmount)}</span>
                      </div>
                    )}
                    {offer.startDate && (
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Start Date</span>
                        <span style={{ color: 'var(--on-surface)' }}>
                          {new Date(offer.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    )}
                  </div>
                  {offer.notes && (
                    <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-white/5">{offer.notes}</p>
                  )}
                </div>

                {/* Expiry */}
                {offer.expiresAt && (
                  <div className="flex items-center gap-1.5 mb-4">
                    <Clock size={14} className={isExpiringSoon ? 'text-yellow-400' : 'text-slate-400'} />
                    <span className={`text-xs ${isExpiringSoon ? 'text-yellow-400' : 'text-slate-400'}`}>
                      {formatExpiry(offer.expiresAt)}
                    </span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAccept(offer.id)}
                    disabled={!!actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl font-label bg-green-500 text-white hover:bg-green-600 transition-colors disabled:opacity-50"
                  >
                    {isAcceptLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                    Accept Offer
                  </button>
                  <button
                    onClick={() => handleReject(offer.id)}
                    disabled={!!actionLoading}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 text-xs rounded-xl font-label transition-colors disabled:opacity-50"
                    style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444' }}
                  >
                    {isRejectLoading ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                    Decline
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Past Offers */}
      {(loadingPast || pastOffers.length > 0) && (
        <>
          <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Past Offers</h3>
          {loadingPast ? (
            <div className="space-y-3">
              <div className="h-16 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }} />
            </div>
          ) : (
            <div className="space-y-3">
              {pastOffers.map((offer: any, idx: number) => {
                const company = offer.application?.job?.company?.name ?? 'Company';
                const role = offer.application?.job?.title ?? 'Role';
                const initial = company[0]?.toUpperCase() ?? 'C';
                const gradient = GRADIENTS[idx % GRADIENTS.length];
                const isAccepted = offer.status === 'ACCEPTED';

                return (
                  <div
                    key={offer.id}
                    className="rounded-2xl p-4 border border-white/5 opacity-70"
                    style={{ backgroundColor: 'var(--surface-container)' }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-sm`}>
                          {initial}
                        </div>
                        <div>
                          <p className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>
                            {company} · {role}
                          </p>
                          {offer.baseSalary && (
                            <p className="text-xs text-slate-400">{formatCurrency(offer.baseSalary)} base salary</p>
                          )}
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${isAccepted ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                        {isAccepted ? 'Accepted' : 'Declined'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
