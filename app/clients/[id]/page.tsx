import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Client, Project } from '@/lib/types';
import ProjectsTable from '@/components/ProjectsTable';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getClient(id: string): Promise<Client | null> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}

async function getClientProjects(clientId: string): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false });

  if (error) return [];
  return data;
}

export default async function ClientDetailPage({ params }: PageProps) {
  const { id } = await params;
  const client = await getClient(id);

  if (!client) {
    notFound();
  }

  const projects = await getClientProjects(id);
  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(dateString));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="py-8 border-b border-[#1a1a24]">
          <div className="flex items-center gap-3">
            <Link 
              href="/"
              className="w-8 h-8 rounded-lg bg-[#1a1a24] hover:bg-[#252530] flex items-center justify-center"
            >
              <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-semibold text-white">{client.name}</h1>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    client.status === 'active'
                      ? 'bg-[#00d4ff]/10 text-[#00d4ff]'
                      : 'bg-zinc-500/10 text-zinc-500'
                  }`}
                >
                  {client.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-sm text-zinc-500">Client details</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/clients/${id}/edit`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-zinc-300 border border-[#1a1a24] hover:border-[#252530] hover:bg-[#14141a] rounded-lg"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Client
              </Link>
              <Link
                href={`/clients/${id}/projects/new`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#0a0a0f] bg-[#00d4ff] hover:bg-[#00b8e6] rounded-lg shadow-[0_0_15px_rgba(0,212,255,0.25)]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Project
              </Link>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="py-8 space-y-8">
          {/* Client Info */}
          <section>
            <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wide mb-4">Information</h2>
            <div className="bg-[#0f0f14] border border-[#1a1a24] rounded-lg p-5">
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Email</dt>
                  <dd className="mt-1 text-sm text-white">
                    {client.email ? (
                      <a href={`mailto:${client.email}`} className="hover:text-[#00d4ff]">
                        {client.email}
                      </a>
                    ) : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Website</dt>
                  <dd className="mt-1 text-sm text-white">
                    {client.website ? (
                      <a href={client.website} target="_blank" rel="noopener noreferrer" className="hover:text-[#00d4ff]">
                        {client.website.replace(/^https?:\/\//, '')}
                      </a>
                    ) : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Projects</dt>
                  <dd className="mt-1 text-sm text-white">{projects.length}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Total Budget</dt>
                  <dd className="mt-1 text-sm text-white">{formatCurrency(totalBudget)}</dd>
                </div>
              </dl>
              {client.notes && (
                <div className="mt-6 pt-6 border-t border-[#1a1a24]">
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Notes</dt>
                  <dd className="mt-1 text-sm text-zinc-300">{client.notes}</dd>
                </div>
              )}
              <div className="mt-6 pt-6 border-t border-[#1a1a24]">
                <p className="text-xs text-zinc-500">
                  Added on {formatDate(client.created_at)}
                </p>
              </div>
            </div>
          </section>

          {/* Projects */}
          <section>
            <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wide mb-4">Projects</h2>
            <ProjectsTable projects={projects} clientId={id} />
          </section>
        </main>
      </div>
    </div>
  );
}
