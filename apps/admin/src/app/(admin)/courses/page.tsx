'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { DataTable } from '@/components/ui/data-table'
import { ExportCSVButton } from '@/components/ui/export-csv-button'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { StatusBadge } from '@/components/ui/status-badge'
import { TableSkeleton } from '@/components/ui/loading-skeleton'
import { coursesApi } from '@/lib/api'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Star, Users, X } from 'lucide-react'

interface EditForm {
  id: string
  title: string
  instructor: string
  level: string
  price: string
  status: string
}

export default function CoursesPage() {
  const [page, setPage] = useState(1)
  const [editForm, setEditForm] = useState<EditForm | null>(null)
  const queryClient = useQueryClient()

  const { data: courses, isLoading } = useQuery({
    queryKey: ['courses', page],
    queryFn: () => coursesApi.list(page, 20).then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => coursesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses'] })
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => coursesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      setEditForm(null)
    }
  })

  const openEdit = (row: any) => {
    setEditForm({
      id: row.id,
      title: row.title ?? '',
      instructor: row.instructor ?? '',
      level: row.level ?? 'BEGINNER',
      price: String(row.price ?? '0'),
      status: row.status ?? 'DRAFT',
    })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-white/5 px-8 py-6" style={{ backgroundColor: '#1c2026' }}>
        <PageHeader title="Courses" description="Manage educational content and training courses" />
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="space-y-6">
          <div className="flex gap-4">
            <ExportCSVButton data={courses?.data || []} filename="courses.csv" />
          </div>

          {isLoading ? (
            <TableSkeleton />
          ) : courses ? (
            <DataTable
              columns={[
                {
                  key: 'title',
                  label: 'Course',
                  render: (val) => <span className="font-medium text-sm">{val}</span>,
                  width: '200px'
                },
                {
                  key: 'instructor',
                  label: 'Instructor',
                  render: (val) => <span className="text-sm">{val}</span>,
                  width: '150px'
                },
                {
                  key: 'level',
                  label: 'Level',
                  render: (val) => <span className="text-sm capitalize">{val.toLowerCase()}</span>,
                  width: '100px'
                },
                {
                  key: 'enrollments',
                  label: 'Enrollments',
                  render: (val) => (
                    <div className="flex items-center gap-1 text-sm">
                      <Users className="h-4 w-4 text-slate-400" />
                      {val}
                    </div>
                  ),
                  width: '100px'
                },
                {
                  key: 'rating',
                  label: 'Rating',
                  render: (val) => (
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {(val ?? 0).toFixed(1)}
                    </div>
                  ),
                  width: '100px'
                },
                {
                  key: 'price',
                  label: 'Price',
                  render: (val) => <span className="text-sm font-medium">{formatCurrency(val)}</span>,
                  width: '100px'
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (val) => <StatusBadge status={val} />,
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
              data={courses.data || []}
            />
          ) : null}
        </div>
      </div>

      {/* Edit Modal */}
      {editForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl p-6 w-full max-w-md shadow-xl border border-white/10" style={{ backgroundColor: '#1c2026' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-white">Edit Course</h3>
              <button onClick={() => setEditForm(null)} className="p-1 hover:bg-white/10 rounded">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                <input
                  className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                  value={editForm.title}
                  onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Instructor</label>
                <input
                  className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                  value={editForm.instructor}
                  onChange={e => setEditForm({ ...editForm, instructor: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Level</label>
                  <select
                    className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                    value={editForm.level}
                    onChange={e => setEditForm({ ...editForm, level: e.target.value })}
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Price ($)</label>
                  <input
                    type="number"
                    className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                    value={editForm.price}
                    onChange={e => setEditForm({ ...editForm, price: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
                <select
                  className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 bg-[#262a31]"
                  value={editForm.status}
                  onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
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
                onClick={() => updateMutation.mutate({ id: editForm.id, data: { title: editForm.title, instructor: editForm.instructor, level: editForm.level, price: Number(editForm.price), status: editForm.status } })}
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
