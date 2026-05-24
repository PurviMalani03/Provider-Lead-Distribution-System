'use client';

import { useEffect, useState } from 'react';

interface Lead {
  id: string;
  name: string;
  phone: string;
  city: string;
  description: string;
  assignedAt: string;
}

interface Provider {
  id: number;
  name: string;
  leadsReceivedCount: number;
  remainingQuota: number;
  assignedLeads: Lead[];
}

export default function ProviderDashboard() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/providers');
        
        if (!response.ok) {
          throw new Error(`Server status error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
          setProviders(data.providers);
          setError(''); 
        } else {
          throw new Error(data.error || 'Failed to parse payload');
        }
      } catch (err: any) {
        console.error('Polling network log:', err);
        setError(err.message || 'Could not update data. Retrying...');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    const intervalId = setInterval(fetchDashboardData, 3000);

    return () => clearInterval(intervalId);
  }, []);

  // UI Fallback State 1: Safe Full-Page Loading Layout
  if (loading && providers.length === 0) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090b', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '4px solid #10b981', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem auto' }}></div>
          <p style={{ color: '#000000', fontSize: '0.9rem' }}>Connecting to live distribution pool...</p>
        </div>
      </div>
    );
  }

  // UI Fallback State 2: Friendly Error View (Bypasses Next.js Crash Overlays!)
  if (error && providers.length === 0) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090b', fontFamily: 'sans-serif', padding: '1rem', boxSizing: 'border-box' }}>
        <div style={{ width: '100%', maxWidth: '450px', border: '1px solid #7f1d1d', borderRadius: '12px', backgroundColor: 'rgba(69, 10, 10, 0.2)', padding: '2rem', textAlign: 'center', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)' }}>
          <div style={{ width: '48px', height: '48px', backgroundColor: 'rgba(127, 29, 29, 0.4)', color: '#f87171', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto', fontSize: '1.5rem', fontWeight: 'bold' }}>!</div>
          <h3 style={{ color: '#fca5a5', margin: '0 0 0.5rem 0', fontSize: '1.2rem' }}>Database Stream Blocked</h3>
          <p style={{ color: '#f87171', fontSize: '0.9rem', margin: '0 0 1.5rem 0', lineHeight: '1.4' }}>{error}</p>
          <p style={{ color: '#71717a', fontSize: '0.75rem', margin: 0 }}>The application is attempting to reconnect every 3 seconds automatically...</p>
        </div>
      </div>
    );
  }

  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ marginBottom: '2rem', borderBottom: '2px solid #eaeaea', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, color: '#111', fontSize: '2rem' }}>📡 Provider Lead Distribution Dashboard</h1>
          <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
            Updates automatically in real time every 3 seconds. Real database state.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#e6f7ff', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid #91d5ff' }}>
          <span style={{ width: '8px', height: '8px', backgroundColor: '#1890ff', borderRadius: '50%', display: 'inline-block' }}></span>
          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#1890ff', textTransform: 'uppercase' }}>LIVE SYNC</span>
        </div>
      </header>

      {/* Grid Layout for the 8 Providers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {providers.map((provider) => (
          <section
            key={provider.id}
            style={{
              border: '1px solid #ccc',
              borderRadius: '8px',
              padding: '1.5rem',
              backgroundColor: '#fff',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
            }}
          >
            {/* Header: Provider Name */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0070f3' }}>{provider.name}</h2>
              <span style={{ fontSize: '0.85rem', backgroundColor: '#3e62b0', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                ID: {provider.id}
              </span>
            </div>

            {/* Assessment Counters */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div style={{ flex: 1, padding: '0.5rem', background: '#98c2e4', borderRadius: '4px', textAlign: 'center' }}>
                <strong style={{ display: 'block', fontSize: '1.2rem', color: '#78a1d3' }}>{provider.leadsReceivedCount}</strong>
                Leads Received
              </div>
              <div style={{ flex: 1, padding: '0.5rem', background: provider.remainingQuota === 0 ? '#191818' : '#98c2e4', borderRadius: '4px', textAlign: 'center' }}>
                <strong style={{ display: 'block', fontSize: '1.2rem', color: provider.remainingQuota === 0 ? '#98c2e4' : '#389e0d' }}>
                  {provider.remainingQuota}
                </strong>
                Remaining Quota
              </div>
            </div>

            {/* Assigned Leads Sub-list */}
            <h3 style={{ fontSize: '1rem', margin: '0 0 0.5rem 0', borderBottom: '1px solid #948c8c', paddingBottom: '0.25rem' }}>
              Assigned Leads ({provider.assignedLeads.length})
            </h3>
            
            {provider.assignedLeads.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#7c7979', fontStyle: 'italic' }}>No leads assigned yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '200px', overflowY: 'auto' }}>
                {provider.assignedLeads.map((lead) => (
                  <div
                    key={lead.id}
                    style={{
                      padding: '0.75rem',
                      background: '#fafafaf',
                      borderRadius: '4px',
                      borderLeft: '3px solid #0070f3',
                      fontSize: '0.85rem',
                    }}
                  >
                    <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{lead.name}</div>
                    <div style={{ color: '#555' }}>📞 {lead.phone} | 📍 {lead.city}</div>
                    <div style={{ color: '#777', marginTop: '0.25rem', fontSize: '0.8rem' }}>📝 {lead.description}</div>
                    <div style={{ color: '#aaa', fontSize: '0.75rem', marginTop: '0.4rem', textAlign: 'right' }}>
                      {new Date(lead.assignedAt).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}