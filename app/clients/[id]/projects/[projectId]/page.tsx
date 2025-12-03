import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Project, Task, Client } from '@/lib/types';
import KanbanBoard from '@/components/KanbanBoard';

interface PageProps {
  params: Promise<{ id: string; projectId: string }>;
}

async function getClient(id: string): Promise<Client | null> {
  const { data, error } = await supabase
    .from('clients')
    .select('id, name')
    .eq('id', id)
    .single();

  if (error) return null;
  return data as Client;
}

async function getProject(projectId: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .single();

  if (error) return null;
  return data;
}

async function getProjectTasks(projectId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });

  if (error) return [];
  return data;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id, projectId } = await params;
  const [client, project, tasks] = await Promise.all([
    getClient(id),
    getProject(projectId),
    getProjectTasks(projectId),
  ]);

  if (!client || !project) {
    notFound();
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(dateString));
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

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="py-8 border-b border-[#1a1a24]">
          <div className="flex items-center gap-3">
            <Link 
              href={`/clients/${id}`}
              className="w-8 h-8 rounded-lg bg-[#1a1a24] hover:bg-[#252530] flex items-center justify-center"
            >
              <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
                <Link href={`/clients/${id}`} className="hover:text-[#00d4ff]">
                  {client.name}
                </Link>
                <span>/</span>
                <span className="text-zinc-400">Projects</span>
              </div>
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-semibold text-white">{project.name}</h1>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    project.status === 'completed'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}
                >
                  {project.status === 'completed' ? 'Completed' : 'In Progress'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="py-8 space-y-8">
          {/* Project Info */}
          <section>
            <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wide mb-4">Project Details</h2>
            <div className="bg-[#0f0f14] border border-[#1a1a24] rounded-lg p-5">
              {project.description && (
                <p className="text-sm text-zinc-300 mb-4">{project.description}</p>
              )}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Budget</dt>
                  <dd className="mt-1 text-sm text-white font-medium">{formatCurrency(project.budget)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Start Date</dt>
                  <dd className="mt-1 text-sm text-white">{formatDate(project.start_date)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">End Date</dt>
                  <dd className="mt-1 text-sm text-white">{formatDate(project.end_date)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Tasks</dt>
                  <dd className="mt-1 text-sm text-white">{tasks.length}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Kanban Board */}
          <section>
            <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wide mb-4">Task Board</h2>
            <KanbanBoard tasks={tasks} projectId={projectId} />
          </section>
        </main>
      </div>
    </div>
  );
}

