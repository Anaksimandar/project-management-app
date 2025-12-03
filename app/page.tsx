import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ClientWithProjects } from '@/lib/types';
import ClientsTable from '@/components/ClientsTable';

async function getClientsWithProjects(): Promise<ClientWithProjects[]> {
  const { data: clients, error: clientsError } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false });

  if (clientsError) {
    console.error('Error fetching clients:', clientsError);
    return [];
  }

  const { data: projects, error: projectsError } = await supabase
    .from('projects')
    .select('client_id, budget');

  if (projectsError) {
    console.error('Error fetching projects:', projectsError);
    return clients.map(client => ({
      ...client,
      projectCount: 0,
      totalBudget: 0,
    }));
  }

  const projectStats = projects.reduce((acc, project) => {
    if (project.client_id) {
      if (!acc[project.client_id]) {
        acc[project.client_id] = { count: 0, totalBudget: 0 };
      }
      acc[project.client_id].count += 1;
      acc[project.client_id].totalBudget += project.budget || 0;
    }
    return acc;
  }, {} as Record<string, { count: number; totalBudget: number }>);

  return clients.map(client => ({
    ...client,
    projectCount: projectStats[client.id]?.count || 0,
    totalBudget: projectStats[client.id]?.totalBudget || 0,
  }));
}

export default async function Home() {
  const clients = await getClientsWithProjects();

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="py-8 border-b border-[#1a1a24]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-lg font-semibold text-white">Project Manager App</h1>
                <p className="text-sm text-zinc-500">By Александар Петровић</p>
              </div>
            </div>
            <Link
              href="/clients/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#0a0a0f] bg-[#00d4ff] hover:bg-[#00b8e6] rounded-lg shadow-[0_0_15px_rgba(0,212,255,0.25)]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Client
            </Link>
          </div>
        </header>

        {/* Main content */}
        <main className="py-8">
          <div className="mb-6">
            <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wide">Clients</h2>
          </div>
          <ClientsTable clients={clients} />
        </main>
      </div>
    </div>
  );
}
