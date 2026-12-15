'use client';

import React, { useState } from 'react';
import { Download, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { counselingApi, api } from '@/lib/api';

function StatSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 text-center animate-pulse" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
      <div className="h-8 w-20 rounded mx-auto mb-2" style={{ backgroundColor: '#262a31' }} />
      <div className="h-3 w-24 rounded mx-auto" style={{ backgroundColor: '#262a31' }} />
    </div>
  );
}

function fmt(n: number) {
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n}`;
}

export default function CounselorEarningsPage() {
  const [payoutLoading, setPayoutLoading] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const handleRequestPayout = async () => {
    setPayoutLoading(true);
    try {
      await api.post('/counseling/payout', { type: 'standard' });
      toast.success('Payout request submitted successfully! Processing takes 3-5 business days.');
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message ?? err?.response?.data?.message ?? 'Failed to submit payout request. Please try again.');
    } finally {
      setPayoutLoading(false);
    }
  };

  const handleWithdraw = async () => {
    setWithdrawLoading(true);
    try {
      await api.post('/counseling/payout', { type: 'withdrawal', amount: pendingAmount });
      toast.success(`Withdrawal of $${pendingAmount.toLocaleString()} submitted! Funds will arrive in 3-5 business days.`);
      setShowWithdrawConfirm(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message ?? err?.response?.data?.message ?? 'Failed to submit withdrawal. Please try again.');
    } finally {
      setWithdrawLoading(false);
    }
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['counselor-earnings'],
    queryFn: () => counselingApi.getEarnings().then((r: any) => r.data?.data ?? r.data),
    staleTime: 120_000,
  });

  const earnings = data ?? {};

  // Normalise fields — backend may return different shapes
  const thisMonth: number = earnings.thisMonth ?? earnings.currentMonth ?? 0;
  const allTime: number = earnings.total ?? earnings.allTime ?? earnings.lifetime ?? 0;
  const sessionCount: number = earnings.sessionCount ?? earnings.totalSessions ?? earnings.completedSessions ?? 0;
  const avgRating: number = earnings.avgRating ?? earnings.averageRating ?? 0;
  const monthly: any[] = earnings.monthly ?? earnings.monthlyBreakdown ?? [];
  const payouts: any[] = earnings.payouts ?? earnings.payoutHistory ?? [];
  const transactions: any[] = earnings.transactions ?? earnings.recentTransactions ?? earnings.sessions ?? [];
  const pendingAmount: number = earnings.pendingAmount ?? earnings.pendingPayout ?? earnings.available ?? 0;

  const maxMonthly = Math.max(...monthly.map((m: any) => m.amount ?? m.total ?? 0), 1);

  const kpis = [
    { label: 'This Month', value: isLoading ? '…' : `$${thisMonth.toLocaleString()}`, color: '#4ade80', border: 'rgba(74,222,128,0.2)' },
    { label: 'All Time', value: isLoading ? '…' : `$${allTime.toLocaleString()}`, color: '#dfe2eb', border: 'rgba(255,255,255,0.05)' },
    { label: 'Sessions Completed', value: isLoading ? '…' : String(sessionCount), color: '#00E5FF', border: 'rgba(0,229,255,0.15)' },
    { label: 'Avg. Rating', value: isLoading ? '…' : avgRating ? `★ ${avgRating.toFixed(1)}` : '—', color: '#fcd34d', border: 'rgba(255,255,255,0.05)' },
  ];

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      {/* Header */}
      <div className="mb-6 md:mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold font-headline text-white tracking-tight">
            Earnings & <span className="text-green-400">Payouts</span>
          </h2>
          <p className="text-slate-400 mt-1 font-label">Track your income, session history, and payout requests.</p>
        </div>
        <button
          onClick={handleRequestPayout}
          disabled={payoutLoading}
          className="flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl font-bold transition-opacity hover:opacity-90 self-start sm:self-auto disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}
        >
          {payoutLoading ? <Loader2 size={14} className="animate-spin" /> : null}
          Request Payout
        </button>
      </div>

      {/* Error */}
      {isError && (
        <div className="rounded-2xl p-4 border border-red-500/20 flex items-center gap-3 mb-6" style={{ backgroundColor: 'rgba(239,68,68,0.05)' }}>
          <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">Failed to load earnings data. Please refresh.</p>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
        {isLoading
          ? [1, 2, 3, 4].map(i => <StatSkeleton key={i} />)
          : kpis.map((stat) => (
              <div key={stat.label} className="rounded-2xl p-5 border text-center" style={{ backgroundColor: 'rgba(28,32,38,0.4)', borderColor: stat.border }}>
                <p className="text-3xl font-bold font-headline" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1 font-label">{stat.label}</p>
              </div>
            ))
        }
      </div>

      {/* Monthly Chart */}
      <div className="rounded-2xl p-6 border border-white/5 mb-8" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-headline font-semibold text-white">Monthly Earnings</h3>
          {monthly.length > 1 && (() => {
            const last = monthly[monthly.length - 1]?.amount ?? 0;
            const prev = monthly[monthly.length - 2]?.amount ?? 1;
            const pct = prev > 0 ? Math.round(((last - prev) / prev) * 100) : 0;
            return pct !== 0 ? (
              <div className={`flex items-center gap-2 text-xs ${pct > 0 ? 'text-green-400' : 'text-red-400'}`}>
                <TrendingUp size={13} />
                <span>{pct > 0 ? '+' : ''}{pct}% vs last month</span>
              </div>
            ) : null;
          })()}
        </div>
        {isLoading ? (
          <div className="flex items-end gap-4 h-36">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t animate-pulse" style={{ height: `${30 + i * 10}%`, backgroundColor: '#262a31' }} />
                <div className="h-2 w-6 rounded animate-pulse" style={{ backgroundColor: '#262a31' }} />
              </div>
            ))}
          </div>
        ) : monthly.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">No monthly data available yet.</p>
        ) : (
          <div className="flex items-end gap-4 h-36 px-2 mb-3">
            {monthly.map((m: any, i: number) => {
              const amount = m.amount ?? m.total ?? 0;
              const heightPct = Math.max((amount / maxMonthly) * 100, 3);
              const label = m.month ?? m.label ?? m.name ?? `M${i + 1}`;
              const isLast = i === monthly.length - 1;
              return (
                <div key={label} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-slate-400">{fmt(amount)}</span>
                  <div
                    className="w-full rounded-t-lg hover:opacity-80 transition-all cursor-pointer"
                    style={{
                      height: `${heightPct}%`,
                      background: isLast
                        ? 'linear-gradient(to top, #00daf3, #00E5FF)'
                        : 'linear-gradient(to top, rgba(0,229,255,0.3), rgba(0,229,255,0.6))',
                    }}
                  />
                  <span className="text-xs text-slate-500">{String(label).slice(0, 3)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Payout History */}
        {payouts.length > 0 && (
          <div className="col-span-1 lg:col-span-7">
            <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ backgroundColor: '#1c2026' }}>
              <div className="px-6 py-4 border-b border-white/5" style={{ backgroundColor: '#262a31' }}>
                <h4 className="font-headline font-semibold text-white">Payout History</h4>
              </div>
              <div className="divide-y divide-white/5">
                {payouts.map((payout: any, i: number) => {
                  const label = payout.month ?? payout.label ?? payout.period ?? `Payout ${i + 1}`;
                  const amount = payout.amount ?? payout.total ?? 0;
                  const date = payout.date ?? payout.paidAt ?? payout.processedAt ?? '';
                  const sess = payout.sessions ?? payout.sessionCount ?? '';
                  const mentees = payout.mentees ?? payout.menteeCount ?? '';
                  return (
                    <div key={i} className="flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors">
                      <div>
                        <p className="text-sm font-bold text-white">{label}</p>
                        <p className="text-xs text-slate-400">
                          {sess ? `${sess} sessions` : ''}
                          {sess && mentees ? ' · ' : ''}
                          {mentees ? `${mentees} mentees` : ''}
                        </p>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <div>
                          <p className="text-base font-bold text-green-400">${Number(amount).toLocaleString()}</p>
                          {date && <p className="text-xs text-slate-500">{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
                        </div>
                        <button
                          onClick={() => {
                            const invoiceWindow = window.open('', '_blank');
                            if (invoiceWindow) {
                              invoiceWindow.document.write(`
                                <html><head><title>Invoice - ${label}</title>
                                <style>
                                  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 40px; max-width: 700px; margin: 0 auto; color: #1a1a1a; }
                                  h1 { font-size: 28px; margin-bottom: 4px; } h2 { color: #555; font-weight: normal; font-size: 16px; margin-top: 0; }
                                  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #00b8cc; padding-bottom: 20px; margin-bottom: 30px; }
                                  .amount { font-size: 32px; font-weight: bold; color: #00897b; } .meta { color: #666; font-size: 14px; line-height: 1.8; }
                                  table { width: 100%; border-collapse: collapse; margin: 20px 0; } th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 14px; }
                                  th { background: #f5f5f5; font-weight: 600; } .total-row td { font-weight: bold; border-top: 2px solid #333; }
                                  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #999; font-size: 12px; text-align: center; }
                                  @media print { body { padding: 20px; } }
                                </style></head><body>
                                <div class="header"><div><h1>OpenHire</h1><h2>Payout Invoice</h2></div><div style="text-align:right"><div class="amount">$${Number(amount).toLocaleString()}</div><div class="meta">${label}</div></div></div>
                                <div class="meta"><strong>Period:</strong> ${label}<br/>${sess ? `<strong>Sessions:</strong> ${sess}` : ''}${sess && mentees ? '<br/>' : ''}${mentees ? `<strong>Mentees:</strong> ${mentees}` : ''}${date ? `<br/><strong>Paid:</strong> ${new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}</div>
                                <table><thead><tr><th>Description</th><th>Amount</th></tr></thead><tbody>
                                <tr><td>Counseling sessions - ${label}</td><td>$${Number(amount).toLocaleString()}</td></tr>
                                <tr class="total-row"><td>Total Payout</td><td>$${Number(amount).toLocaleString()}</td></tr>
                                </tbody></table>
                                <div class="footer">Generated by OpenHire on ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                                </body></html>
                              `);
                              invoiceWindow.document.close();
                              setTimeout(() => invoiceWindow.print(), 300);
                            }
                          }}
                          className="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded-lg border border-white/10 text-slate-300 hover:border-white/30 transition-all"
                        >
                          <Download size={11} /> Invoice
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Recent Transactions */}
        <div className={`col-span-1 ${payouts.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
          <div className="rounded-2xl border border-white/5 overflow-hidden" style={{ backgroundColor: '#1c2026' }}>
            <div className="px-6 py-4 border-b border-white/5" style={{ backgroundColor: '#262a31' }}>
              <h4 className="font-headline font-semibold text-white">Recent Transactions</h4>
            </div>
            {isLoading ? (
              <div className="divide-y divide-white/5">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center justify-between px-5 py-3 animate-pulse">
                    <div className="space-y-1">
                      <div className="h-3 w-28 rounded" style={{ backgroundColor: '#262a31' }} />
                      <div className="h-2.5 w-40 rounded" style={{ backgroundColor: '#262a31' }} />
                    </div>
                    <div className="h-4 w-14 rounded" style={{ backgroundColor: '#262a31' }} />
                  </div>
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No transactions yet.</p>
            ) : (
              <div className="divide-y divide-white/5">
                {transactions.map((tx: any, i: number) => {
                  const client = tx.client ?? tx.clientName ??
                    (tx.jobSeeker ? `${tx.jobSeeker.firstName ?? ''} ${tx.jobSeeker.lastName ?? ''}`.trim() : 'Client');
                  const type = tx.type ?? tx.topic ?? tx.sessionType ?? 'Session';
                  const amount = tx.amount ?? tx.price ?? tx.rate ?? 0;
                  const status = (tx.status ?? 'paid').toLowerCase();
                  const date = tx.date ?? tx.completedAt ?? tx.scheduledAt ?? '';
                  const dateLabel = date
                    ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : '';
                  return (
                    <div key={i} className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors">
                      <div>
                        <p className="text-xs font-semibold text-white">{client}</p>
                        <p className="text-xs text-slate-400">{type}{dateLabel ? ` · ${dateLabel}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-bold text-green-400">+${amount}</p>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full capitalize"
                          style={status === 'paid' || status === 'completed'
                            ? { backgroundColor: 'rgba(74,222,128,0.1)', color: '#4ade80' }
                            : { backgroundColor: 'rgba(245,158,11,0.1)', color: '#fcd34d' }
                          }
                        >
                          {status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pending payout */}
          {pendingAmount > 0 && (
            <div className="mt-4 p-4 rounded-2xl border" style={{ backgroundColor: 'rgba(74,222,128,0.05)', borderColor: 'rgba(74,222,128,0.2)' }}>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-400 font-label">Pending Payout</p>
                  <p className="text-xl font-bold font-headline text-green-400">${pendingAmount.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">Available to withdraw</p>
                </div>
                <button onClick={() => setShowWithdrawConfirm(true)} className="text-sm py-2.5 px-5 rounded-xl font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
                  Withdraw Now
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Withdraw Confirmation Dialog */}
      {showWithdrawConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)' }}>
          <div className="rounded-3xl p-8 w-full max-w-sm border" style={{ backgroundColor: '#31353c', borderColor: 'rgba(74,222,128,0.2)', boxShadow: '0 40px 80px rgba(0,0,0,0.8)' }}>
            <h3 className="font-headline text-lg font-bold text-white mb-2">Confirm Withdrawal</h3>
            <p className="text-sm text-slate-400 mb-4">
              Are you sure you want to withdraw <span className="text-green-400 font-bold">${pendingAmount.toLocaleString()}</span>? Funds will be sent to your registered payout method in 3-5 business days.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleWithdraw}
                disabled={withdrawLoading}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white' }}
              >
                {withdrawLoading && <Loader2 size={14} className="animate-spin" />}
                Confirm Withdraw
              </button>
              <button onClick={() => setShowWithdrawConfirm(false)} className="px-4 py-2.5 rounded-xl text-sm border border-white/10 text-slate-400 hover:text-white transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
