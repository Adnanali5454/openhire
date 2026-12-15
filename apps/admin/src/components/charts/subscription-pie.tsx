'use client'

import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'
import { SubscriptionDataPoint } from '@/types'

interface SubscriptionPieProps {
  data: SubscriptionDataPoint[]
}

const COLORS: Record<string, string> = {
  'FREE': '#94a3b8',
  'PRO': '#3b82f6',
  'PREMIUM': '#8b5cf6',
  'BUSINESS': '#ec4899',
  'ENTERPRISE': '#f59e0b'
}

export function SubscriptionPie({ data }: SubscriptionPieProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Subscriptions by Tier</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="tier"
            cx="50%"
            cy="50%"
            outerRadius={80}
            label
          >
            {data.map((entry) => (
              <Cell key={`cell-${entry.tier}`} fill={COLORS[entry.tier] || '#94a3b8'} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
