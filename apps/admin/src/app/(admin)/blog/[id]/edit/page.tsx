'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { blogApi } from '@/lib/api';
import { toast } from 'sonner';

export default function EditBlogPostPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id ?? '');
  const [form, setForm] = useState({ title: '', slug: '', excerpt: '', content: '', coverImage: '', category: '', published: false });
  const [saving, setSaving] = useState(false);

  const { data: post, isLoading } = useQuery({
    queryKey: ['admin-blog-post', id],
    queryFn: () => blogApi.getById(id).then((r: any) => r.data?.data ?? r.data),
    enabled: !!id,
  });

  useEffect(() => {
    if (!post) return;
    setForm({
      title: post.title ?? '',
      slug: post.slug ?? '',
      excerpt: post.excerpt ?? '',
      content: post.content ?? '',
      coverImage: post.coverImage ?? post.thumbnail ?? '',
      category: post.category ?? '',
      published: (post.status ?? post.published) === 'PUBLISHED' || post.published === true,
    });
  }, [post]);

  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { published, ...rest } = form;
      await blogApi.update(id, { ...rest, slug: form.slug || slugify(form.title), status: published ? 'PUBLISHED' : 'DRAFT' } as any);
      toast.success('Post updated');
      router.push('/blog');
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message ?? 'Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  const input = 'w-full px-3 py-2 rounded-lg bg-openhire-surface border border-openhire-border text-sm';

  if (isLoading) {
    return <div className="max-w-3xl mx-auto"><p className="text-sm text-openhire-muted">Loading…</p></div>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Blog Post</h1>
      <form onSubmit={submit} className="space-y-4">
        <input className={input} placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <input className={input} placeholder="Slug (auto from title if blank)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        <input className={input} placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <input className={input} placeholder="Cover image URL" value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
        <textarea className={input} placeholder="Excerpt" rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
        <textarea className={input} placeholder="Content (markdown)" rows={12} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published</label>
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-openhire-primary text-white text-sm font-medium disabled:opacity-50">{saving ? 'Saving…' : 'Save Changes'}</button>
          <button type="button" onClick={() => router.push('/blog')} className="px-4 py-2 rounded-lg border border-openhire-border text-sm">Cancel</button>
        </div>
      </form>
    </div>
  );
}
