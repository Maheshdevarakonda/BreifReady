import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, HelpCircle } from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { PriorityBadge } from '../components/ui/Badge.jsx';

export function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/templates')
      .then(({ data }) => setTemplates(data.templates || []))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load templates.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      title="Project Templates"
      subtitle="Domain-specific requirement categories and suggested starter questions (never auto-confirmed)."
    >
      {loading && (
        <div className="bg-white border border-[#E7E7E5] rounded-2xl p-10 text-center text-sm text-[#737373]">
          Loading templates...
        </div>
      )}
      {error && (
        <div className="bg-white border border-[#D95757]/30 rounded-2xl p-6 text-sm text-[#D95757]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="bg-white border border-[#E7E7E5] rounded-3xl p-7 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[#7357FF] font-semibold">
                    {tpl.category}
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#111111] mt-1">
                    {tpl.name}
                  </h2>
                </div>
                <Layers className="w-5 h-5 text-[#737373] shrink-0" />
              </div>

              <p className="text-sm text-[#737373]">{tpl.tagline}</p>

              <div>
                <p className="font-mono-meta text-[11px] uppercase text-[#737373] mb-2">
                  Suggested Requirement Areas (Optional)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tpl.suggestedCategories.map((cat) => (
                    <span
                      key={cat}
                      className="px-2.5 py-1 rounded-lg bg-[#F6F6F4] border border-[#E7E7E5] text-xs text-[#525252]"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-[#E7E7E5] space-y-2">
                <p className="font-mono-meta text-[11px] uppercase text-[#737373] flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#7357FF]" />
                  Starter Questions
                </p>
                {tpl.suggestedQuestions.map((sq, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-[#525252]">
                    <PriorityBadge priority={sq.priority} />
                    <span>{sq.question}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E7E7E5] flex items-center justify-between">
              <span className="text-[11px] text-[#737373]">
                Suggestions remain unconfirmed until client approval
              </span>
              <Link
                to={`/new-brief?template=${tpl.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2a] text-white text-xs font-medium"
              >
                Use Template
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
