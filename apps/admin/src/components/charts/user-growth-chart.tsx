'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { UserGrowthDataPoint } from '@/types'

interface UserGrowthChartProps {
  data: UserGrowthDataPoint[]
}

export function UserGrowthChart({ data }: UserGrowthChartProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">User Growth by Role</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
          <Legend />
          <Bar dataKey="job_seeker" fill="#3b82f6" name="Job Seekers" />
          <Bar dataKey="recruiter" fill="#10b981" name="Recruiters" />
          <Bar dataKey="career_counselor" fill="#f59e0b" name="Counselors" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
