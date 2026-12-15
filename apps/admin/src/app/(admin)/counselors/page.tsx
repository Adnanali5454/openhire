'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { DataTable } from '@/components/ui/data-table'
import { ExportCSVButton } from '@/components/ui/export-csv-button'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/ui/status-badge'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { counselorsApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'

export default function CounselorsPage() {
  const [filters, setFilters] = useState({ status: '' })
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data: apps, isLoading } = useQuery({
    queryKey: ['counselor-applications', page, filters],
    queryFn: () => counselorsApi.listApplications(page, 20, filters.status || undefined).then(r => r.data)
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => counselorsApi.approve(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['counselor-applications'] })
  })

  const rejectMutation = useMutation({
    mutationFn: (id: string) => counselorsApi.reject(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['counselor-applications'] })
  })

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-white/5 px-8 py-6" style={{ backgroundColor: '#1c2026' }}>
        <PageHeader title="Counselor Applications" description="Review and manage career counselor applications" />
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="space-y-6">
          <div className="flex gap-4">
            <select
              value={filters.status}
              onChange={(e) => { setFilters({ ...filters, status: e.target.value }); setPage(1) }}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300" style={{ backgroundColor: '#262a31' }}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <ExportCSVButton data={apps?.data || []} filename="counselor-applications.csv" />
          </div>

          {isLoading ? (
            <TableSkeleton />
          ) : apps ? (
            <DataTable
              columns={[
                {
                  key: 'name',
                  label: 'Name',
                  render: (val, row: any) => (
                    <div>
                      <p className="font-medium text-sm">{val}</p>
                      <p className="text-xs text-slate-500">{row.email}</p>
                    </div>
                  ),
                  width: '200px'
                },
                {
                  key: 'specialization',
                  label: 'Specialization',
                  render: (val) => <span className="text-sm">{val}</span>,
                  width: '180px'
                },
                {
                  key: 'experience',
                  label: 'Experience',
                  render: (val) => <span className="text-sm">{val} years</span>,
                  width: '100px'
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (val) => <StatusBadge status={val} />,
                  width: '120px'
                },
                {
                  key: 'appliedAt',
                  label: 'Applied',
                  render: (val) => <span className="text-sm text-slate-400">{formatDate(val)}</span>,
                  width: '130px'
                },
                {
                  key: 'id',
                  label: 'Actions',
                  render: (val, row: any) => (
                    <DropdownMenu
                      items={[
                        { label: 'Approve', onClick: () => approveMutation.mutate(val) },
                        { label: 'Reject', onClick: () => rejectMutation.mutate(val), variant: 'danger' }
                      ]}
                    />
                  ),
                  width: '80px'
                }
              ]}
              data={apps.data || []}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
