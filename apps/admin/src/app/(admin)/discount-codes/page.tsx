'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { DataTable } from '@/components/ui/data-table'
import { ExportCSVButton } from '@/components/ui/export-csv-button'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { discountCodesApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Copy, X } from 'lucide-react'

interface EditForm {
  id: string
  code: string
  type: string
  value: string
  maxUses: string
  expiresAt: string
  isActive: boolean
}

export default function DiscountCodesPage() {
  const [page, setPage] = useState(1)
  const [editForm, setEditForm] = useState<EditForm | null>(null)
  const queryClient = useQueryClient()

  const { data: codes, isLoading } = useQuery({
    queryKey: ['discount-codes', page],
    queryFn: () => discountCodesApi.list(page, 20).then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => discountCodesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['discount-codes'] })
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => discountCodesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discount-codes'] })
      setEditForm(null)
    }
  })

  const openEdit = (row: any) => {
    setEditForm({
      id: row.id,
      code: row.code ?? '',
      type: row.type ?? 'PERCENTAGE',
      value: String(row.value ?? ''),
      maxUses: String(row.maxUses ?? ''),
      expiresAt: row.expiresAt ? row.expiresAt.slice(0, 10) : '',
      isActive: !!row.isActive,
    })
  }

  const handleSave = () => {
    if (!editForm) return
    updateMutation.mutate({
      id: editForm.id,
      data: {
        code: editForm.code,
        type: editForm.type,
        value: Number(editForm.value),
        maxUses: editForm.maxUses ? Number(editForm.maxUses) : null,
        expiresAt: editForm.expiresAt || null,
        isActive: editForm.isActive,
      }
    })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-white/5 px-8 py-6" style={{ backgroundColor: '#1c2026' }}>
        <PageHeader title="Discount Codes" description="Manage promotional discount codes" />
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="space-y-6">
          <div className="flex gap-4">
            <ExportCSVButton data={codes?.data || []} filename="discount-codes.csv" />
          </div>

          {isLoading ? (
            <TableSkeleton />
          ) : codes ? (
            <DataTable
              columns={[
                {
                  key: 'code',
                  label: 'Code',
                  render: (val) => (
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-sm">{val}</span>
                      <button
                        className="p-1 hover:bg-white/10 rounded"
                        onClick={() => navigator.clipboard.writeText(val)}
                      >
                        <Copy className="h-4 w-4 text-slate-400" />
                      </button>
                    </div>
                  ),
                  width: '150px'
                },
                {
                  key: 'type',
                  label: 'Type',
                  render: (val) => <span className="text-sm capitalize">{val.toLowerCase()}</span>,
                  width: '100px'
                },
                {
                  key: 'value',
                  label: 'Value',
                  render: (val, row: any) => (
                    <span className="text-sm font-medium">
                      {row.type === 'PERCENTAGE' ? `${val}%` : `$${val}`}
                    </span>
                  ),
                  width: '100px'
                },
                {
                  key: 'usedCount',
                  label: 'Used',
                  render: (val, row: any) => (
                    <span className="text-sm">{val} {row.maxUses ? `/ ${row.maxUses}` : ''}</span>
                  ),
                  width: '100px'
                },
                {
                  key: 'expiresAt',
                  label: 'Expires',
                  render: (val) => <span className="text-sm">{val ? formatDate(val) : 'Never'}</span>,
                  width: '130px'
                },
                {
                  key: 'isActive',
                  label: 'Status',
                  render: (val) => (
                    <span className={`text-sm px-2 py-1 rounded-full ${
                      val ? 'bg-green-900/30 text-green-400' : 'bg-white/5 text-slate-400'
                    }`}>
                      {val ? 'Active' : 'Inactive'}
                    </span>
                  ),
                  width: '100px'
                },
                {
                  key: 'id',
                  label: 'Actions',
                  render: (val, row: any) => (
                    <DropdownMenu
                      items={[
                        { label: 'Edit', onClick: () => openEdit(row) },
                        { label: 'Delete', onClick: () => deleteMutation.mutate(val), variant: 'danger' }
                      ]}
                    />
                  ),
                  width: '80px'
                }
              ]}
              data={codes.data || []}
            />
          ) : null}
        </div>
      </div>

      {/* Edit Modal */}
      {editForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl p-6 w-full max-w-md shadow-xl border border-white/10" style={{ backgroundColor: '#1c2026' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-white">Edit Discount Code</h3>
              <button onClick={() => setEditForm(null)} className="p-1 hover:bg-white/10 rounded">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Code</label>
                <input
                  className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31] font-mono"
                  value={editForm.code}
                  onChange={e => setEditForm({ ...editForm, code: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Type</label>
                  <select
                    className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                    value={editForm.type}
                    onChange={e => setEditForm({ ...editForm, type: e.target.value })}
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED">Fixed ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Value {editForm.type === 'PERCENTAGE' ? '(%)' : '($)'}
                  </label>
                  <input
                    type="number"
                    className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                    value={editForm.value}
                    onChange={e => setEditForm({ ...editForm, value: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Max Uses</label>
                  <input
                    type="number"
                    placeholder="Unlimited"
                    className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                    value={editForm.maxUses}
                    onChange={e => setEditForm({ ...editForm, maxUses: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Expires</label>
                  <input
                    type="date"
                    className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                    value={editForm.expiresAt}
                    onChange={e => setEditForm({ ...editForm, expiresAt: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={editForm.isActive}
                  onChange={e => setEditForm({ ...editForm, isActive: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="isActive" className="text-sm text-slate-300">Active</label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setEditForm(null)}
                className="flex-1 py-2 rounded-lg border border-white/10 text-sm text-slate-400 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="flex-1 py-2 rounded-lg bg-slate-900 text-sm text-white font-medium hover:bg-slate-800 disabled:opacity-60"
              >
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
