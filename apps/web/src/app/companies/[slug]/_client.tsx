'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/common/loading-spinner';
import { EmptyState } from '@/components/common/empty-state';
import JobCard from '@/components/jobs/job-card';
import {
  Globe,
  Linkedin,
  Twitter,
  Facebook,
  Users,
  Award,
  MapPin,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';

interface Company {
  id: string;
  slug: string;
  name: string;
  logo?: string;
  banner?: string;
  industry?: string;
  website?: string;
  size?: string;
  rating?: number;
  reviewsCount?: number;
  description?: string;
  benefits?: string;
  culture?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  };
  verified?: boolean;
}

interface Job {
  id: string;
  slug: string;
  title: string;
  description: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType: string;
  locationType: string;
  company: Company;
  createdAt: string;
}

export default function CompanyProfilePage({ params }: { params: { slug: string } }) {
  const [activeTab, setActiveTab] = useState('about');

  // Fetch company details — backend wraps payloads in { success, data }
  const { data: company, isLoading: companyLoading } = useQuery<Company>({
    queryKey: ['company', params.slug],
    queryFn: async () => {
      const response = await api.get<any>(`/companies/${params.slug}`);
      return (response.data?.data ?? response.data) as Company;
    },
  });

  // Fetch company jobs
  const { data: jobs } = useQuery<Job[]>({
    queryKey: ['company-jobs', params.slug],
    queryFn: async () => {
      const response = await api.get<any>(`/companies/${params.slug}/jobs`);
      const raw = response.data?.data ?? response.data;
      return (Array.isArray(raw) ? raw : raw?.jobs ?? []) as Job[];
    },
  });

  if (companyLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (!company) {
    return <EmptyState title="Company not found" description="The company you're looking for doesn't exist." />;
  }

  const bannerGradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

  return (
    <div className="min-h-screen bg-[#10141a]">
      {/* Banner */}
      <div
        className="h-48 bg-gradient-to-r from-blue-600 to-purple-600"
        style={company.banner ? { backgroundImage: `url(${company.banner})` } : {}}
      />

      {/* Header */}
      <div className="bg-[#1c2026] border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start gap-6 mb-6">
            {company.logo && <img src={company.logo} alt={company.name} className="w-24 h-24 rounded-lg shadow-md" />}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">{company.name}</h1>
                {company.verified && <CheckCircle className="text-blue-600" size={24} />}
              </div>
              {company.industry && <p className="text-lg text-slate-400 mb-3">{company.industry}</p>}

              <div className="flex flex-wrap gap-4">
                {company.size && (
                  <div className="flex items-center gap-2">
                    <Users size={18} className="text-slate-400" />
                    <span>{company.size} employees</span>
                  </div>
                )}
                {company.rating && (
                  <div className="flex items-center gap-2">
                    <Award size={18} className="text-yellow-500" />
                    <span>
                      {company.rating} ★ ({company.reviewsCount} reviews)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer">
                <Button>
                  <Globe size={18} className="mr-2" />
                  Visit Website
                </Button>
              </a>
            )}
          </div>

          {/* Social Links */}
          {company.socialLinks && (
            <div className="flex gap-4">
              {company.socialLinks.linkedin && (
                <a
                  href={company.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-[#00E5FF]"
                >
                  <Linkedin size={20} />
                </a>
              )}
              {company.socialLinks.twitter && (
                <a
                  href={company.socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-blue-400"
                >
                  <Twitter size={20} />
                </a>
              )}
              {company.socialLinks.facebook && (
                <a
                  href={company.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-[#00E5FF]"
                >
                  <Facebook size={20} />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="about" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="jobs">
              Jobs {jobs && jobs.length > 0 && <span className="ml-2">({jobs.length})</span>}
            </TabsTrigger>
            <TabsTrigger value="culture">Culture</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          {/* About Tab */}
          <TabsContent value="about" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About the Company</CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <p className="text-slate-300 whitespace-pre-line">{company.description}</p>
              </CardContent>
            </Card>

            {company.benefits && (
              <Card>
                <CardHeader>
                  <CardTitle>Benefits & Perks</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none">
                  <p className="text-slate-300 whitespace-pre-line">{company.benefits}</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs">
            {jobs && jobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No open positions"
                description="This company doesn't have any open positions at the moment."
              />
            )}
          </TabsContent>

          {/* Culture Tab */}
          <TabsContent value="culture">
            <Card>
              <CardHeader>
                <CardTitle>Company Culture</CardTitle>
              </CardHeader>
              <CardContent>
                {company.culture ? (
                  <p className="text-slate-300 whitespace-pre-line">{company.culture}</p>
                ) : (
                  <p className="text-slate-500">No culture information available.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            <Card>
              <CardHeader>
                <CardTitle>Company Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-400">No reviews yet. Be the first to share your experience with this company.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
