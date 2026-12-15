'use client'

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { DataTable } from '@/components/ui/data-table'
import { ExportCSVButton } from '@/components/ui/export-csv-button'
import { StatusBadge } from '@/components/ui/status-badge'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { applicationsApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'

export default function ApplicationsPage() {
  const [filters, setFilters] = useState({ status: '', company: '' })
  const [page, setPage] = useState(1)

  const { data: applications, isLoading } = useQuery({
    queryKey: ['applications', page, filters],
    queryFn: () => applicationsApi.list(page, 20, filters.status || undefined, filters.company || undefined).then(r => r.data)
  })

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-white/5 px-8 py-6" style={{ backgroundColor: '#1c2026' }}>
        <PageHeader title="Applications" description="Review and manage job applications" />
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
              <option value="APPLIED">Applied</option>
              <option value="REVIEWING">Reviewing</option>
              <option value="SHORTLISTED">Shortlisted</option>
              <option value="INTERVIEWED">Interviewed</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <ExportCSVButton data={applications?.data || []} filename="applications.csv" />
          </div>

          {isLoading ? (
            <TableSkeleton />
          ) : applications ? (
            <DataTable
              columns={[
                {
                  key: 'candidateName',
                  label: 'Candidate',
                  render: (val, row: any) => (
                    <div>
                      <p className="font-medium text-sm">{val}</p>
                      <p className="text-xs text-slate-500">{row.candidateEmail}</p>
                    </div>
                  ),
                  width: '200px'
                },
                {
                  key: 'jobTitle',
                  label: 'Job Title',
                  render: (val) => <span className="text-sm">{val}</span>,
                  width: '150px'
                },
                {
                  key: 'company',
                  label: 'Company',
                  render: (val) => <span className="text-sm">{val}</span>,
                  width: '130px'
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (val) => <StatusBadge status={val} />,
                  width: '120px'
                },
                {
                  key: 'matchScore',
                  label: 'Match',
                  render: (val) => (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 rounded-full h-2 max-w-xs" style={{ backgroundColor: '#31353c' }}>
                        <div className="h-2 rounded-full" style={{ width: `${val}%`, background: 'linear-gradient(135deg, #00E5FF, #00b8cc)' }}></div>
                      </div>
                      <span className="text-sm font-medium">{val}%</span>
                    </div>
                  ),
                  width: '150px'
                },
                {
                  key: 'appliedAt',
                  label: 'Applied',
                  render: (val) => <span className="text-sm text-slate-400">{formatDate(val)}</span>,
                  width: '130px'
                }
              ]}
              data={applications.data || []}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
