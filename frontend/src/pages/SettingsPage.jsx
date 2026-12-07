import React, { useEffect, useState } from 'react';
import { ShieldCheck, Cpu, Lock } from 'lucide-react';
import { api } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function SettingsPage() {
  const { user } = useAuth();
  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    api
      .get('/system/ai-status')
      .then(({ data }) => setAiStatus(data))
      .catch(() => {});
  }, []);

  return (
    <AppShell
      title="Settings & System Status"
      subtitle="Account details, server-side AI configuration status, and privacy guarantees."
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E7E7E5] rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#111111]">
            <Lock className="w-4 h-4 text-[#7357FF]" />
            <h2 className="font-display text-lg font-bold">Account Profile</h2>
          </div>
          <div className="space-y-3 text-sm">
            <div className="p-3.5 rounded-xl bg-[#F6F6F4]">
              <span className="text-xs text-[#737373] block">Full Name</span>
              <span className="font-medium text-[#111111]">{user?.name}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F6F4]">
              <span className="text-xs text-[#737373] block">Email Address</span>
              <span className="font-medium text-[#111111]">{user?.email}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E7E7E5] rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#111111]">
            <Cpu className="w-4 h-4 text-[#7357FF]" />
            <h2 className="font-display text-lg font-bold">
              Server AI Engine Status
            </h2>
          </div>

          {aiStatus ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F6F6F4]">
                <span className="text-xs text-[#737373]">API Key Status</span>
                <span
                  className={`font-mono-meta text-xs font-semibold ${
                    aiStatus.configured ? 'text-[#238B64]' : 'text-[#D95757]'
                  }`}
                >
                  {aiStatus.configured ? 'CONFIGURED (SERVER-SIDE)' : 'NOT CONFIGURED'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F6F6F4]">
                <span className="text-xs text-[#737373]">Provider & Model</span>
                <span className="font-mono-meta text-xs text-[#111111]">
                  {aiStatus.provider} · {aiStatus.model}
                </span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F6F6F4]">
                <span className="text-xs text-[#737373]">Max Follow-Up Rounds</span>
                <span className="font-mono-meta text-xs text-[#111111]">
                  {aiStatus.maxFollowUpRounds} rounds
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#737373]">Checking server status...</p>
          )}
        </div>

        <div className="lg:col-span-2 bg-white border border-[#E7E7E5] rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#238B64]">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Privacy & Responsible AI Disclosures
            </h2>
          </div>
          <p className="text-sm text-[#525252] leading-relaxed">
            {aiStatus?.privacyNotice ||
              'Client project text is processed via server-side API calls to your configured LLM provider. API keys and JWT secrets are never exposed to the browser.'}
          </p>
          <p className="text-xs text-[#737373]">
            Every project in BriefReady is scoped strictly to your authenticated user ID. Deleting a project removes its requirements, clarification history, and generated specification from MongoDB.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
