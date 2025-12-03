'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Project } from '@/lib/types';

type SortField = 'name' | 'budget' | 'status' | 'start_date' | 'end_date';
type SortDirection = 'asc' | 'desc';

interface ProjectsTableProps {
  projects: Project[];
  clientId: string;
}

export default function ProjectsTable({ projects, clientId }: ProjectsTableProps) {
  const router = useRouter();
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      let aValue: string | number | null;
      let bValue: string | number | null;

      switch (sortField) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'budget':
          aValue = a.budget || 0;
          bValue = b.budget || 0;
          break;
        case 'status':
          aValue = a.status || '';
          bValue = b.status || '';
          break;
        case 'start_date':
          aValue = a.start_date || '';
          bValue = b.start_date || '';
          break;
        case 'end_date':
          aValue = a.end_date || '';
          bValue = b.end_date || '';
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [projects, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    const isActive = sortField === field;
    return (
      <svg 
        className={`w-3.5 h-3.5 ${isActive ? 'text-[#00d4ff]' : 'text-zinc-600'}`} 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        {!isActive ? (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        ) : sortDirection === 'asc' ? (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        ) : (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        )}
      </svg>
    );
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(dateString));
  };

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 border border-[#1a1a24] rounded-lg bg-[#0f0f14]">
        <div className="w-12 h-12 mb-4 rounded-full bg-[#1a1a24] flex items-center justify-center">
          <svg className="w-6 h-6 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-zinc-500 text-sm">No projects yet</p>
      </div>
    );
  }

  return (
    <div className="border border-[#1a1a24] rounded-lg overflow-hidden bg-[#0f0f14]">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#1a1a24]">
            {[
              { key: 'name', label: 'Project' },
              { key: 'budget', label: 'Budget' },
              { key: 'status', label: 'Status' },
              { key: 'start_date', label: 'Start' },
              { key: 'end_date', label: 'End' },
            ].map(({ key, label }) => (
              <th
                key={key}
                onClick={() => handleSort(key as SortField)}
                className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider cursor-pointer hover:text-[#00d4ff] select-none"
              >
                <div className="flex items-center gap-1.5">
                  {label}
                  <SortIcon field={key as SortField} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedProjects.map((project) => (
            <tr 
              key={project.id} 
              onClick={() => router.push(`/clients/${clientId}/projects/${project.id}`)}
              className="hover:bg-[#14141a] cursor-pointer"
            >
              <td className="px-4 py-3">
                <div>
                  <span className="text-sm font-medium text-white">{project.name}</span>
                  {project.description && (
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{project.description}</p>
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-zinc-300 tabular-nums">
                  {formatCurrency(project.budget)}
                </span>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    project.status === 'completed'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}
                >
                  {project.status === 'completed' ? 'Completed' : 'In Progress'}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-zinc-400 tabular-nums">{formatDate(project.start_date)}</span>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-zinc-400 tabular-nums">{formatDate(project.end_date)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
