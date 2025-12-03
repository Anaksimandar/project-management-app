import Link from 'next/link';
import ClientForm from '@/components/ClientForm';

export default function NewClientPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <div>
              <h1 className="text-lg font-semibold text-white">New Client</h1>
              <p className="text-sm text-zinc-500">Add a new client to your list</p>
            </div>
          </div>
        </header>

        {/* Form */}
        <main className="py-8">
          <div className="bg-[#0f0f14] border border-[#1a1a24] rounded-lg p-6">
            <ClientForm />
          </div>
        </main>
      </div>
    </div>
  );
}
