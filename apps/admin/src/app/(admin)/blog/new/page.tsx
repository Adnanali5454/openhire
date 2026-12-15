'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/ui/page-header'
import { blogApi } from '@/lib/api'
import { Loader } from 'lucide-react'

export default function NewBlogPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: '',
    tags: '',
    coverImage: '',
    status: 'DRAFT'
  })

  const mutation = useMutation({
    mutationFn: (data: any) => blogApi.create(data),
    onSuccess: () => {
      toast.success('Blog post created successfully')
      router.push('/blog')
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error?.message || error?.message || 'Failed to create blog post')
    }
  })

  const handleTitleChange = (title: string) => {
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
    setFormData({ ...formData, title, slug })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutation.mutate({
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
    })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-white/5 px-8 py-6" style={{ backgroundColor: '#1c2026' }}>
        <PageHeader title="Create Blog Post" description="Write and publish new blog content" />
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-4xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-lg border border-white/10 p-6" style={{ backgroundColor: '#1c2026' }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31]"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Excerpt (max 300 chars)
                </label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value.substring(0, 300) })}
                  rows={2}
                  className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31]"
                />
                <p className="text-xs text-slate-500 mt-1">{formData.excerpt.length}/300</p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Content *
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                  rows={10}
                  className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31] font-mono text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31]"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Cover Image URL
                </label>
                <input
                  type="text"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded-lg border border-white/10 px-4 py-2 text-slate-300 bg-[#262a31]"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="font-medium py-2 px-6 rounded-lg hover:opacity-90 disabled:opacity-50 flex items-center gap-2" style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
              >
                {mutation.isPending ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Post'
                )}
              </button>
              <button
                type="button"
                onClick={() => router.push('/blog')}
                className="border border-white/10 text-slate-300 font-medium py-2 px-6 rounded-lg hover:bg-white/5"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
