'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';

interface FilterOptions {
  jobTypes: string[];
  locationTypes: string[];
  experienceLevels: string[];
  salaryMin: number;
  salaryMax: number;
}

interface JobFiltersProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  onClear: () => void;
}

const JOB_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'freelance', label: 'Freelance' },
];

const LOCATION_TYPES = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
];

export default function JobFilters({
  filters,
  onFilterChange,
  onClear,
}: JobFiltersProps) {
  const handleJobTypeChange = (value: string, checked: boolean) => {
    const newJobTypes = checked
      ? [...filters.jobTypes, value]
      : filters.jobTypes.filter((t) => t !== value);
    onFilterChange({ ...filters, jobTypes: newJobTypes });
  };

  const handleLocationTypeChange = (value: string, checked: boolean) => {
    const newLocationTypes = checked
      ? [...filters.locationTypes, value]
      : filters.locationTypes.filter((t) => t !== value);
    onFilterChange({ ...filters, locationTypes: newLocationTypes });
  };

  const handleExperienceChange = (value: string, checked: boolean) => {
    const newExperienceLevels = checked
      ? [...filters.experienceLevels, value]
      : filters.experienceLevels.filter((e) => e !== value);
    onFilterChange({ ...filters, experienceLevels: newExperienceLevels });
  };

  const hasActiveFilters =
    filters.jobTypes.length > 0 ||
    filters.locationTypes.length > 0 ||
    filters.experienceLevels.length > 0 ||
    filters.salaryMin > 0 ||
    filters.salaryMax > 0;

  return (
    <Card className="sticky top-8">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          {hasActiveFilters && (
            <button
              onClick={onClear}
              className="text-sm text-[#00E5FF] hover:text-[#00b8cc] flex items-center gap-1"
            >
              <X size={16} />
              Clear All
            </button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Job Type */}
        <div>
          <h4 className="font-semibold text-sm mb-3">Job Type</h4>
          <div className="space-y-2">
            {JOB_TYPES.map((type) => (
              <div key={type.value} className="flex items-center gap-2">
                <Checkbox
                  id={`job-type-${type.value}`}
                  checked={filters.jobTypes.includes(type.value)}
                  onCheckedChange={(checked) =>
                    handleJobTypeChange(type.value, checked === true)
                  }
                />
                <Label
                  htmlFor={`job-type-${type.value}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {type.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Location Type */}
        <div>
          <h4 className="font-semibold text-sm mb-3">Work Location</h4>
          <div className="space-y-2">
            {LOCATION_TYPES.map((location) => (
              <div key={location.value} className="flex items-center gap-2">
                <Checkbox
                  id={`location-${location.value}`}
                  checked={filters.locationTypes.includes(location.value)}
                  onCheckedChange={(checked) =>
                    handleLocationTypeChange(location.value, checked === true)
                  }
                />
                <Label
                  htmlFor={`location-${location.value}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {location.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Experience Level */}
        <div>
          <h4 className="font-semibold text-sm mb-3">Experience Level</h4>
          <div className="space-y-2">
            {EXPERIENCE_LEVELS.map((exp) => (
              <div key={exp.value} className="flex items-center gap-2">
                <Checkbox
                  id={`exp-${exp.value}`}
                  checked={filters.experienceLevels.includes(exp.value)}
                  onCheckedChange={(checked) =>
                    handleExperienceChange(exp.value, checked === true)
                  }
                />
                <Label
                  htmlFor={`exp-${exp.value}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {exp.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Salary Range */}
        <div>
          <h4 className="font-semibold text-sm mb-3">Salary Range (Annual)</h4>
          <div className="space-y-3">
            <div>
              <Label htmlFor="salary-min" className="text-xs text-slate-400">
                Minimum (USD)
              </Label>
              <Input
                id="salary-min"
                type="number"
                placeholder="0"
                value={filters.salaryMin}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    salaryMin: parseInt(e.target.value) || 0,
                  })
                }
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="salary-max" className="text-xs text-slate-400">
                Maximum (USD)
              </Label>
              <Input
                id="salary-max"
                type="number"
                placeholder="999999"
                value={filters.salaryMax}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    salaryMax: parseInt(e.target.value) || 0,
                  })
                }
                className="mt-1"
              />
            </div>
          </div>
        </div>

        {/* Apply Filters */}
        <Button className="w-full text-[#001f24] hover:opacity-90" style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)' }}>
          Apply Filters
        </Button>
      </CardContent>
    </Card>
  );
}
