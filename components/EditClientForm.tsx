'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Client } from '@/lib/types';

interface EditClientFormProps {
  client: Client;
}

interface FormData {
  name: string;
  email: string;
  website: string;
  status: 'active' | 'inactive';
  notes: string;
}

export default function EditClientForm({ client }: EditClientFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: client.name,
    email: client.email || '',
    website: client.website || '',
    status: (client.status as 'active' | 'inactive') || 'active',
    notes: client.notes || '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Client name is required');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const { error: updateError } = await supabase
      .from('clients')
      .update({
        name: formData.name.trim(),
        email: formData.email.trim() || null,
        website: formData.website.trim() || null,
        status: formData.status,
        notes: formData.notes.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', client.id);

    if (updateError) {
      setError(updateError.message);
      setIsSubmitting(false);
      return;
    }

    router.push(`/clients/${client.id}`);
    router.refresh();
  };

  const inputClass = "w-full px-3 py-2 bg-[#0a0a0f] border border-[#1a1a24] rounded-lg text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-[#00d4ff] focus:ring-1 focus:ring-[#00d4ff]";
  const labelClass = "block text-sm font-medium text-zinc-400 mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="name" className={labelClass}>
          Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Client or company name"
          className={inputClass}
          autoFocus
        />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="contact@example.com"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="website" className={labelClass}>
          Website
        </label>
        <input
          type="url"
          id="website"
          name="website"
          value={formData.website}
          onChange={handleChange}
          placeholder="https://example.com"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="status" className={labelClass}>
          Status
        </label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Additional notes about this client..."
          rows={3}
          className={inputClass + " resize-none"}
        />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 text-sm font-medium text-[#0a0a0f] bg-[#00d4ff] hover:bg-[#00b8e6] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-[0_0_15px_rgba(0,212,255,0.2)]"
        >
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

