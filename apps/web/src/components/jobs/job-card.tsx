'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Heart, MapPin, Briefcase, DollarSign, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface JobCardProps {
  job: {
    id: string;
    slug: string;
    title: string;
    company: {
      name: string;
      logo?: string;
      slug?: string;
    };
    location?: string;
    locationType: string;
    jobType: string;
    salaryMin?: number;
    salaryMax?: number;
    createdAt: string;
    savedByUser?: boolean;
    matchScore?: number;
  };
}

export default function JobCard({ job }: JobCardProps) {
  const [isSaved, setIsSaved] = useState(job.savedByUser || false);

  const saveMutation = useMutation({
    mutationFn: () =>
      isSaved
        ? api.delete(`/jobs/${job.id}/save`)
        : api.post(`/jobs/${job.id}/save`),
    onSuccess: () => {
      setIsSaved(!isSaved);
      toast.success(isSaved ? 'Job removed from saved' : 'Job saved successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Failed to save job');
    },
  });

  const salaryRange =
    job.salaryMin && job.salaryMax
      ? `$${(job.salaryMin / 1000).toFixed(0)}k - $${(job.salaryMax / 1000).toFixed(0)}k`
      : job.salaryMin
        ? `$${(job.salaryMin / 1000).toFixed(0)}k+`
        : 'Competitive';

  const companyInitials = job.company.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Link href={`/jobs/${job.slug}`}>
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
        <CardContent className="pt-6 space-y-4">
          {/* Company Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {job.company.logo ? (
                <img
                  src={job.company.logo}
                  alt={job.company.name}
                  className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-[rgba(0,229,255,0.1)] flex items-center justify-center text-xs font-bold text-[#00E5FF] flex-shrink-0">
                  {companyInitials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-400 truncate">{job.company.name}</p>
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                saveMutation.mutate();
              }}
              className="text-slate-500 hover:text-red-600 transition flex-shrink-0"
            >
              <Heart
                size={18}
                className={isSaved ? 'fill-current text-red-600' : ''}
              />
            </button>
          </div>

          {/* Job Title */}
          <div>
            <h3 className="font-bold text-lg line-clamp-2 group-hover:text-[#00E5FF] transition">
              {job.title}
            </h3>
            <p className="text-sm text-slate-400 mt-1">{job.company.name}</p>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {job.location && (
              <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                <MapPin size={12} />
                {job.location}
              </Badge>
            )}
            <Badge variant="secondary" className="flex items-center gap-1 text-xs">
              <Briefcase size={12} />
              {job.jobType}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1 text-xs">
              <DollarSign size={12} />
              {salaryRange}
            </Badge>
          </div>

          {/* Match Score (if provided) */}
          {job.matchScore && (
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-400">Match</span>
                <span className="text-xs font-bold text-[#00E5FF]">{job.matchScore}%</span>
              </div>
              <div className="w-full bg-[#262a31] rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full"
                  style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', width: `${job.matchScore}%` }}
                />
              </div>
            </div>
          )}

          {/* Posted Date */}
          <div className="flex items-center justify-between pt-2 border-t text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
