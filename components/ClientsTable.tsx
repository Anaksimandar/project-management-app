'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ClientWithProjects } from '@/lib/types';

type SortField = 'name' | 'email' | 'status' | 'projectCount' | 'totalBudget' | 'created_at';
type SortDirection = 'asc' | 'desc';

interface ClientsTableProps {
  clients: ClientWithProjects[];
}

export default function ClientsTable({ clients }: ClientsTableProps) {
  const router = useRouter();
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const sortedClients = useMemo(() => {
    return [...clients].sort((a, b) => {
      let aValue: string | number | null;
      let bValue: string | number | null;

      switch (sortField) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'email':
          aValue = (a.email || '').toLowerCase();
          bValue = (b.email || '').toLowerCase();
          break;
        case 'status':
          aValue = a.status || '';
          bValue = b.status || '';
          break;
        case 'projectCount':
          aValue = a.projectCount;
          bValue = b.projectCount;
          break;
        case 'totalBudget':
          aValue = a.totalBudget;
          bValue = b.totalBudget;
          break;
        case 'created_at':
          aValue = a.created_at || '';
          bValue = b.created_at || '';
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [clients, sortField, sortDirection]);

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

  const formatCurrency = (amount: number) => {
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

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 border border-[#1a1a24] rounded-lg bg-[#0f0f14]">
        <div className="w-12 h-12 mb-4 rounded-full bg-[#1a1a24] flex items-center justify-center">
          <svg className="w-6 h-6 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <p className="text-zinc-500 text-sm">No clients yet</p>
      </div>
    );
  }

  return (
    <div className="border border-[#1a1a24] rounded-lg overflow-hidden bg-[#0f0f14]">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#1a1a24]">
            {[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              { key: 'status', label: 'Status' },
              { key: 'projectCount', label: 'Projects' },
              { key: 'totalBudget', label: 'Budget' },
              { key: 'created_at', label: 'Added' },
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
          {sortedClients.map((client) => (
            <tr 
              key={client.id} 
              onClick={() => router.push(`/clients/${client.id}`)}
              className="hover:bg-[#14141a] cursor-pointer"
            >
              <td className="px-4 py-3">
                <span className="text-sm font-medium text-white">{client.name}</span>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-zinc-400">{client.email || '—'}</span>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    client.status === 'active'
                      ? 'bg-[#00d4ff]/10 text-[#00d4ff]'
                      : 'bg-zinc-500/10 text-zinc-500'
                  }`}
                >
                  {client.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-zinc-300 tabular-nums">{client.projectCount}</span>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-zinc-300 tabular-nums">
                  {formatCurrency(client.totalBudget)}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-zinc-500 tabular-nums">{formatDate(client.created_at)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
