import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export interface StatCardProps {
  icon: LucideIcon;
  label?: string;
  title?: string;
  value: string | number;
  description?: string;
  change?: {
    value: number;
    type: 'up' | 'down';
  };
}

export function StatCard({ icon: Icon, label, title, value, description, change }: StatCardProps) {
  const displayLabel = label ?? title ?? '';
  return (
    <Card>
      <CardContent className="flex items-start justify-between pt-6">
        <div>
          <p className="text-sm text-slate-400 mb-1">{displayLabel}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {description && (
            <p className="text-xs text-gray-500 mt-1">{description}</p>
          )}
          {change && (
            <p
              className={`text-xs mt-1 ${
                change.type === 'up' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {change.type === 'up' ? '+' : '-'}{change.value}% from last month
            </p>
          )}
        </div>
        <Icon className="h-8 w-8 text-openhire-primary opacity-20" />
      </CardContent>
    </Card>
  );
}
