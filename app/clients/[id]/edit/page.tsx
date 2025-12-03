import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Client } from '@/lib/types';
import EditClientForm from '@/components/EditClientForm';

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

export default async function EditClientPage({ params }: PageProps) {
  const { id } = await params;
  const client = await getClient(id);

  if (!client) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <div>
              <h1 className="text-lg font-semibold text-white">Edit Client</h1>
              <p className="text-sm text-zinc-500">Update {client.name}</p>
            </div>
          </div>
        </header>

        {/* Form */}
        <main className="py-8">
          <div className="bg-[#0f0f14] border border-[#1a1a24] rounded-lg p-6">
            <EditClientForm client={client} />
          </div>
        </main>
      </div>
    </div>
  );
}

