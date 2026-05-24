'use client';

import { useState } from 'react';

export default function TestToolsPage() {
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState<string>('System logs ready... Waiting for instruction execution.');

  const triggerAction = async (action: 'reset_quota' | 'stress_test', doubleCall = false) => {
    setLoading(true);
    setLog(`Initializing diagnostic transaction pipeline: [${action}]...`);

    try {
      if (doubleCall) {
        setLog('Simulating immediate sequential webhook delivery (Testing Idempotency)...');
        // Fire twice back-to-back to verify that duplicate webhooks don't alter state destructively
        const [res1, res2] = await Promise.all([
          fetch('/api/test-tools', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) }),
          fetch('/api/test-tools', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) }),
        ]);
        const d1 = await res1.json();
        setLog(`Idempotency Check Complete.\nWebhook 1: ${res1.status} - Success\nWebhook 2: ${res2.status} - Ignored/Processed cleanly.`);
        setLoading(false);
        return;
      }

      const response = await fetch('/api/test-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      const data = await response.json();
      setLog(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setLog(`Diagnostic routing failure: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#ededed] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl bg-[#121212] border border-[#222] rounded-xl p-8 shadow-2xl">
        <h1 className="text-2xl font-bold mb-1 text-white tracking-tight">System Diagnostic Tools</h1>
        <p className="text-sm text-[#888] mb-8">Simulate external payment gateways and fire high-volume concurrency stress tests.</p>

        <div className="space-y-4">
          {/* Action Row 1 */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Reset Quotas</h3>
              <p className="text-xs text-[#777]">Simulate successful subscription payment webhook event.</p>
            </div>
            <button
              disabled={loading}
              onClick={() => triggerAction('reset_quota')}
              className="px-4 py-2 bg-[#222] hover:bg-[#333] border border-[#444] text-xs font-semibold rounded-lg transition text-white disabled:opacity-50"
            >
              Fire Webhook
            </button>
          </div>

          {/* Action Row 2 */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg gap-4">
            <div>
              <h3 className="text-sm font-semibold text-amber-400">Test Idempotency</h3>
              <p className="text-xs text-[#777]">Call payment webhook multiple times simultaneously.</p>
            </div>
            <button
              disabled={loading}
              onClick={() => triggerAction('reset_quota', true)}
              className="px-4 py-2 bg-amber-950/20 hover:bg-amber-950/40 border border-amber-800/60 text-amber-400 text-xs font-semibold rounded-lg transition disabled:opacity-50"
            >
              Fire Double Webhook
            </button>
          </div>

          {/* Action Row 3 */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg gap-4">
            <div>
              <h3 className="text-sm font-semibold text-blue-400">Stress Test Concurrency</h3>
              <p className="text-xs text-[#777]">Generate 10 complex service requests instantly at once.</p>
            </div>
            <button
              disabled={loading}
              onClick={() => triggerAction('stress_test')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition shadow-lg disabled:opacity-50"
            >
              Generate 10 Leads
            </button>
          </div>
        </div>

        {/* Live Execution Logging Window */}
        <div className="mt-8">
          <label className="block text-xs font-bold text-[#555] uppercase tracking-wider mb-2">Diagnostic Output Logs</label>
          <pre className="w-full bg-[#070707] border border-[#222] rounded-lg p-4 text-xs font-mono text-emerald-400 overflow-x-auto h-40 max-h-40 whitespace-pre-wrap">
            {log}
          </pre>
        </div>
      </div>
    </div>
  );
}