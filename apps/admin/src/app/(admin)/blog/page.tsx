'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/ui/page-header'
import { DataTable } from '@/components/ui/data-table'
import { ExportCSVButton } from '@/components/ui/export-csv-button'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/ui/status-badge'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { blogApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Eye } from 'lucide-react'

export default function BlogPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()
  const router = useRouter()

  const { data: posts, isLoading } = useQuery({
    queryKey: ['blog', page, search],
    queryFn: () => blogApi.list(page, 20, search || undefined).then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => blogApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['blog'] })
  })

  const publishMutation = useMutation({
    mutationFn: (id: string) => blogApi.publish(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['blog'] })
  })

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-white/5 px-8 py-6" style={{ backgroundColor: '#1c2026' }}>
        <PageHeader
          title="Blog Posts"
          description="Manage platform blog content"
          action={{ label: 'New Post', onClick: () => router.push('/blog/new') }}
        />
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="space-y-6">
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Search posts..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="flex-1 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300" style={{ backgroundColor: '#262a31' }}
            />
            <ExportCSVButton data={posts?.data || []} filename="blog-posts.csv" />
          </div>

          {isLoading ? (
            <TableSkeleton />
          ) : posts ? (
            <DataTable
              columns={[
                {
                  key: 'title',
                  label: 'Post',
                  render: (val, row: any) => (
                    <div>
                      <p className="font-medium text-sm">{val}</p>
                      <p className="text-xs text-slate-500">/{row.slug}</p>
                    </div>
                  ),
                  width: '250px'
                },
                {
                  key: 'category',
                  label: 'Category',
                  render: (val) => <span className="text-sm">{val}</span>,
                  width: '120px'
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (val) => <StatusBadge status={val} />,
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
                  key: 'publishedAt',
                  label: 'Published',
                  render: (val) => <span className="text-sm text-slate-400">{val ? formatDate(val) : 'Draft'}</span>,
                  width: '130px'
                },
                {
                  key: 'id',
                  label: 'Actions',
                  render: (val, row: any) => (
                    <DropdownMenu
                      items={[
                        { label: 'Edit', onClick: () => router.push(`/blog/${val}/edit`) },
                        { label: row.status === 'PUBLISHED' ? 'Unpublish' : 'Publish', onClick: () => publishMutation.mutate(val) },
                        { label: 'Delete', onClick: () => deleteMutation.mutate(val), variant: 'danger' }
                      ]}
                    />
                  ),
                  width: '80px'
                }
              ]}
              data={posts.data || []}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
