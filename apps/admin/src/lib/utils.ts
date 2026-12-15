import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return inputs.filter(Boolean).join(' ')
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

export function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value)
}

export function formatNumber(value: number): string {
  if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M'
  if (value >= 1000) return (value / 1000).toFixed(1) + 'K'
  return value.toString()
}

export function formatPercent(value: number): string {
  return value.toFixed(1) + '%'
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'ACTIVE': 'bg-green-100 text-green-800',
    'SUSPENDED': 'bg-yellow-100 text-yellow-800',
    'BANNED': 'bg-red-100 text-red-800',
    'INACTIVE': 'bg-gray-100 text-gray-800',
    'PUBLISHED': 'bg-green-100 text-green-800',
    'DRAFT': 'bg-gray-100 text-gray-800',
    'PAUSED': 'bg-yellow-100 text-yellow-800',
    'CLOSED': 'bg-red-100 text-red-800',
    'APPLIED': 'bg-blue-100 text-blue-800',
    'REVIEWING': 'bg-orange-100 text-orange-800',
    'SHORTLISTED': 'bg-purple-100 text-purple-800',
    'INTERVIEWED': 'bg-indigo-100 text-indigo-800',
    'OFFER': 'bg-green-100 text-green-800',
    'REJECTED': 'bg-red-100 text-red-800'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

export function truncateText(text: string, length: number): string {
  return text.length > length ? text.substring(0, length) + '...' : text
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}
