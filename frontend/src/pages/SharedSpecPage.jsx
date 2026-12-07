import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { Logo } from '../components/ui/Logo.jsx';
import { StatusBadge } from '../components/ui/Badge.jsx';
import { exportSpecificationToPdf } from '../utils/specExport.js';

export function SharedSpecPage() {
  const { token } = useParams();
  const [spec, setSpec] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/shared/${token}`)
      .then(({ data }) => setSpec(data.specification))
      .catch((err) => setError(extractErrorMessage(err, 'Shared specification not found.')))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F6F6F4] text-[#111111]">
      <header className="bg-white border-b border-[#E7E7E5] px-6 py-4 flex items-center justify-between">
        <Link to="/">
          <Logo size="sm" />
        </Link>
        {spec && (
          <button
            onClick={() => exportSpecificationToPdf(spec)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        )}
      </header>

      <main className="max-w-4xl mx-auto px-5 py-10 space-y-6">
        {loading && (
          <div className="bg-white border border-[#E7E7E5] rounded-2xl p-10 text-center text-sm text-[#737373]">
            Loading shared specification...
          </div>
        )}
        {error && (
          <div className="bg-white border border-[#D95757]/30 rounded-2xl p-8 text-center text-sm text-[#D95757]">
            {error}
          </div>
        )}

        {spec && (
          <>
            <div className="bg-white border border-[#E7E7E5] rounded-2xl p-7 space-y-3">
              <span className="font-mono-meta text-xs uppercase text-[#7357FF] font-semibold">
                Shared Read-Only Specification · {spec.projectOverview?.projectCategory}
              </span>
              <h1 className="font-display text-3xl font-extrabold">
                {spec.projectOverview?.projectName}
              </h1>
              <p className="text-sm text-[#525252] leading-relaxed">
                {spec.projectOverview?.summary}
              </p>
              <blockquote className="p-4 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] text-xs">
                <strong>Original Client Request:</strong> “
                {spec.projectOverview?.originalClientRequest}”
              </blockquote>
            </div>

            <div className="bg-white border border-[#E7E7E5] rounded-2xl p-7 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#238B64]">
                Confirmed Project Scope
              </h2>
              {spec.confirmedScope?.length ? (
                spec.confirmedScope.map((c, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#238B64] shrink-0 mt-0.5" />
                    <div>
                      <strong>{c.title}:</strong> {c.description}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#737373]">No confirmed items yet.</p>
              )}
            </div>

            <div className="bg-white border border-[#E7E7E5] rounded-2xl p-7 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#B87714]">
                Unresolved Decisions (To Be Confirmed)
              </h2>
              {spec.unresolvedDecisions?.length ? (
                spec.unresolvedDecisions.map((u, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-[#525252]">
                    <AlertTriangle className="w-4 h-4 text-[#E7A23B] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#111111]">
                        {u.requirementId} · {u.title} ({u.status}):
                      </strong>{' '}
                      {u.recommendedQuestion}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#238B64]">None remaining.</p>
              )}
            </div>

            <div className="bg-white border border-[#E7E7E5] rounded-2xl p-7 space-y-3">
              <h2 className="font-display text-lg font-bold">
                Traceability Matrix
              </h2>
              <div className="space-y-2">
                {(spec.traceabilityMatrix || []).map((t) => (
                  <div
                    key={t.requirementId}
                    className="p-3 rounded-xl bg-[#F6F6F4] text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <strong className="font-mono-meta">{t.requirementId}:</strong>{' '}
                      {t.title} — <span className="text-[#737373]">{t.originalWording}</span>
                    </div>
                    <StatusBadge status={t.finalStatus} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
