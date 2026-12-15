'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { DataTable } from '@/components/ui/data-table'
import { ExportCSVButton } from '@/components/ui/export-csv-button'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/ui/status-badge'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { jobsApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Eye, MessageSquare } from 'lucide-react'

export default function JobsPage() {
  const [filters, setFilters] = useState({ status: '', company: '' })
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs', page, filters],
    queryFn: () => jobsApi.list(page, 20, filters.status || undefined, filters.company || undefined).then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => jobsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] })
  })

  const featureMutation = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      featured ? jobsApi.unfeature(id) : jobsApi.feature(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] })
  })

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-white/5 px-8 py-6" style={{ backgroundColor: '#1c2026' }}>
        <PageHeader title="Jobs" description="Manage job postings on the platform" />
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <input
              type="text"
              placeholder="Search by company..."
              value={filters.company}
              onChange={(e) => { setFilters({ ...filters, company: e.target.value }); setPage(1) }}
              className="flex-1 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300" style={{ backgroundColor: '#262a31' }}
            />
            <select
              value={filters.status}
              onChange={(e) => { setFilters({ ...filters, status: e.target.value }); setPage(1) }}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300" style={{ backgroundColor: '#262a31' }}
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="PAUSED">Paused</option>
              <option value="CLOSED">Closed</option>
            </select>
            <ExportCSVButton data={jobs?.data || []} filename="jobs.csv" />
          </div>

          {isLoading ? (
            <TableSkeleton />
          ) : jobs ? (
            <DataTable
              columns={[
                {
                  key: 'title',
                  label: 'Job Title',
                  render: (val, row: any) => (
                    <div>
                      <p className="font-medium text-sm">{val}</p>
                      <p className="text-xs text-slate-500">{row.company.name}</p>
                    </div>
                  ),
                  width: '250px'
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (val) => <StatusBadge status={val} />,
                  width: '100px'
                },
                {
                  key: 'applicationsCount',
                  label: 'Applications',
                  render: (val) => (
                    <div className="flex items-center gap-1 text-sm">
                      <MessageSquare className="h-4 w-4 text-slate-400" />
                      {val}
                    </div>
                  ),
                  width: '100px'
                },
                {
                  key: 'views',
                  label: 'Views',
                  render: (val) => (
                    <div className="flex items-center gap-1 text-sm">
                      <Eye className="h-4 w-4 text-slate-400" />
                      {val}
                    </div>
                  ),
                  width: '80px'
                },
                {
                  key: 'postedAt',
                  label: 'Posted',
                  render: (val) => <span className="text-sm text-slate-400">{formatDate(val)}</span>,
                  width: '130px'
                },
                {
                  key: 'id',
                  label: 'Actions',
                  render: (val, row: any) => (
                    <DropdownMenu
                      items={[
                        { label: row.featured ? 'Unfeature' : 'Feature', onClick: () => featureMutation.mutate({ id: val, featured: !!row.featured }) },
                        { label: 'Delete', onClick: () => deleteMutation.mutate(val), variant: 'danger' }
                      ]}
                    />
                  ),
                  width: '80px'
                }
              ]}
              data={jobs.data || []}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
