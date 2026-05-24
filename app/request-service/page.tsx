'use client';

import { useState } from 'react';

export default function RequestServicePage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    serviceType: 'Service 1',
    description: '',
  });

  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'idle', message: '' });

    try {
      const response = await fetch('/api/request-service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStatus({ type: 'success', message: '🚀 Lead created and distributed successfully!' });
        setFormData({ name: '', phone: '', city: '', serviceType: 'Service 1', description: '' });
      } else {
        setStatus({ type: 'error', message: result.error || 'Submission failed' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Network error occurred. Please try again.' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#ededed] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121212] border border-[#222] rounded-xl p-8 shadow-2xl">
        <h1 className="text-2xl font-bold mb-2 text-white tracking-tight">Request a Service</h1>
        <p className="text-sm text-[#888] mb-6">Submit your details to match with available providers instantly.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#aaa] uppercase tracking-wider mb-1">Full Name</label>
            <input
              type="text"
              required
              placeholder="Jane Doe"
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#aaa] uppercase tracking-wider mb-1">Phone Number</label>
            <input
              type="tel"
              required
              placeholder="9999999999"
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#aaa] uppercase tracking-wider mb-1">City</label>
            <input
              type="text"
              required
              placeholder="Boston"
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#aaa] uppercase tracking-wider mb-1">Service Type</label>
            <select
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
              value={formData.serviceType}
              onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
            >
              <option value="Service 1">Service 1</option>
              <option value="Service 2">Service 2</option>
              <option value="Service 3">Service 3</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#aaa] uppercase tracking-wider mb-1">Project Description</label>
            <textarea
              required
              rows={3}
              placeholder="Describe what services you need..."
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-lg transition shadow-lg mt-2"
          >
            Submit Request
          </button>
        </form>

        {status.type !== 'idle' && (
          <div
            className={`mt-4 p-3 rounded-lg text-sm text-center border font-medium transition ${
              status.type === 'success'
                ? 'bg-emerald-950/30 border-emerald-800 text-emerald-400'
                : 'bg-rose-950/30 border-rose-800 text-rose-400'
            }`}
          >
            {status.message}
          </div>
        )}
      </div>
    </div>
  );
}