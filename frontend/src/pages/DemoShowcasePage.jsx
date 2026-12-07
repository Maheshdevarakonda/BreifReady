import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  GitCompare,
  Sparkles,
  FileText,
  Info,
} from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { Logo } from '../components/ui/Logo.jsx';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge.jsx';

export function DemoShowcasePage() {
  const [sample, setSample] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('requirements');
  const [checkedDeliverables, setCheckedDeliverables] = useState({});

  useEffect(() => {
    let active = true;
    api
      .get('/system/demo/sample')
      .then(({ data }) => {
        if (active) setSample(data);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Failed to load sample showcase.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleDeliverable = (id) => {
    setCheckedDeliverables((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[#F6F6F4] text-[#111111]">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="Back to landing page">
              <Logo size="sm" />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7A23B]/15 text-[#B87714] border border-[#E7A23B]/30 text-xs font-medium">
              <Info className="w-3.5 h-3.5" />
              Precomputed Sample Data — Offline Presentation Reference (Not Live AI)
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#525252] hover:bg-[#F6F6F4] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Home
            </Link>
            <Link
              to="/new-brief?sample=1"
              className="px-4 py-2 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5"
            >
              Run Live Pipeline
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* Transparent Banner */}
        <div className="bg-white border border-[#E7E7E5] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[#B87714] font-semibold">
              Hackathon Two-Minute Walkthrough · Sample Data Mode
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
              {sample?.projectName || 'Loading Sample Project...'}
            </h1>
            <p className="text-sm text-[#737373] mt-1">
              This showcase uses precomputed sample output to illustrate all 13
              BriefReady stages without requiring login. To analyze requests live
              with your LLM key, use “Run Live Pipeline”.
            </p>
          </div>
          {sample && (
            <div className="shrink-0 bg-[#F6F6F4] border border-[#E7E7E5] rounded-2xl px-5 py-3 text-right">
              <p className="font-mono-meta text-[11px] text-[#737373] uppercase">
                Documented Readiness
              </p>
              <p className="font-display text-3xl font-extrabold text-[#111111]">
                {sample.readinessMetrics.readinessScore}%
              </p>
              <p className="text-xs text-[#D95757] font-medium">
                {sample.readinessMetrics.criticalUnresolvedCount} critical blockers
              </p>
            </div>
          )}
        </div>

        {loading && (
          <div className="bg-white border border-[#E7E7E5] rounded-2xl p-10 text-center text-sm text-[#737373]">
            Loading demonstration data...
          </div>
        )}

        {error && (
          <div className="bg-white border border-[#D95757]/30 rounded-2xl p-6 text-sm text-[#D95757]">
            {error}
          </div>
        )}

        {sample && (
          <>
            {/* Original Client Request Box */}
            <div className="bg-white border border-[#E7E7E5] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-meta text-xs uppercase tracking-wider text-[#737373]">
                  Step 01 · Original Client Request (Preserved Verbatim)
                </span>
                <span className="text-xs text-[#737373]">
                  Category: {sample.projectCategory}
                </span>
              </div>
              <blockquote className="p-4 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] text-sm sm:text-base text-[#111111] leading-relaxed">
                “{sample.originalClientRequest}”
              </blockquote>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'requirements', label: `Requirements (${sample.requirements.length})` },
                { id: 'ambiguities', label: `Ambiguity Review (${sample.ambiguities.length})` },
                { id: 'clarification', label: `Clarification & Contradictions (${sample.clarificationLoopSample.length})` },
                { id: 'specification', label: 'Final Spec & Deliverables' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap border transition-all ${
                    activeTab === tab.id
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#525252] border-[#E7E7E5] hover:bg-[#F6F6F4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'requirements' && (
              <div className="grid grid-cols-1 gap-4">
                {sample.requirements.map((req) => (
                  <div
                    key={req.requirementId}
                    className="bg-white border border-[#E7E7E5] rounded-2xl p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-meta text-xs font-semibold text-[#737373]">
                          {req.requirementId}
                        </span>
                        <h3 className="font-display font-bold text-base">
                          {req.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={req.priority} />
                        <StatusBadge status={req.status} />
                      </div>
                    </div>
                    <p className="text-sm text-[#525252]">{req.description}</p>

                    {req.sourceEvidence?.length > 0 ? (
                      <div className="mt-3 p-3 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] text-xs space-y-1">
                        <span className="font-mono-meta uppercase text-[#238B64] font-semibold">
                          Verified Source Evidence:
                        </span>
                        {req.sourceEvidence.map((ev, idx) => (
                          <p key={idx} className="text-[#111111]">
                            “{ev.quote}”{' '}
                            <span className="font-mono-meta text-[#737373]">
                              [{ev.startIndex}–{ev.endIndex}]
                            </span>
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs font-mono-meta text-[#D95757]">
                        Evidence: No supporting statement found in original request.
                      </p>
                    )}

                    {req.elaboratedDescription && (
                      <div className="mt-3 p-3 rounded-xl bg-[#7357FF]/[0.04] border border-[#7357FF]/15 text-xs">
                        <span className="font-semibold text-[#7357FF]">
                          AI Elaboration (Separate from verbatim quote):
                        </span>{' '}
                        {req.elaboratedDescription}
                      </div>
                    )}

                    {req.suggestions?.length > 0 && (
                      <div className="mt-3 p-3 rounded-xl bg-[#A6E7D5]/25 border border-[#238B64]/20 text-xs">
                        <span className="font-semibold text-[#238B64]">
                          Optional Suggestion (Not confirmed in scope):
                        </span>{' '}
                        {req.suggestions[0].text}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'ambiguities' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {sample.ambiguities.map((amb) => (
                  <div
                    key={amb.ambiguityId}
                    className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-meta text-xs text-[#737373]">
                        {amb.ambiguityId} · {amb.location}
                      </span>
                      <StatusBadge status="unclear" />
                    </div>
                    <p className="font-display text-xl font-bold text-[#111111]">
                      “{amb.phrase}”
                    </p>
                    <p className="text-xs text-[#525252] leading-relaxed">
                      <strong className="text-[#111111]">Why ambiguous:</strong>{' '}
                      {amb.whyAmbiguous}
                    </p>
                    <p className="text-xs text-[#525252]">
                      <strong className="text-[#111111]">Missing info:</strong>{' '}
                      {amb.missingInfo}
                    </p>
                    <div className="pt-2 border-t border-[#E7E7E5]">
                      <p className="font-mono-meta text-[10px] uppercase text-[#737373] mb-1">
                        Possible Interpretations (Not Approved)
                      </p>
                      <ul className="list-disc pl-4 text-xs text-[#737373] space-y-1">
                        {amb.possibleInterpretations.map((interp) => (
                          <li key={interp}>{interp}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F6F4] text-xs">
                      <span className="font-semibold text-[#7357FF] block mb-0.5">
                        Recommended Question:
                      </span>
                      {amb.recommendedQuestion}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'clarification' && (
              <div className="space-y-4">
                {sample.clarificationLoopSample.map((item) => (
                  <div
                    key={item.questionId}
                    className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-meta text-xs font-semibold text-[#737373]">
                          {item.questionId} → {item.requirementId}
                        </span>
                        <PriorityBadge priority={item.priority} />
                      </div>
                      <StatusBadge status={item.aiClassification} />
                    </div>
                    <p className="font-display font-bold text-base">
                      Question: {item.questionText}
                    </p>
                    <div className="p-3.5 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] text-sm">
                      <span className="font-mono-meta text-[11px] uppercase text-[#737373] block mb-1">
                        Sample Client Response
                      </span>
                      “{item.clientAnswer}”
                    </div>

                    {item.aiReasoning && (
                      <p className="text-xs text-[#525252]">
                        <strong className="text-[#111111]">AI Analysis:</strong>{' '}
                        {item.aiReasoning}
                      </p>
                    )}

                    {item.followUpQuestion && (
                      <div className="p-3.5 rounded-xl bg-[#7357FF]/[0.06] border border-[#7357FF]/20 text-xs">
                        <span className="font-semibold text-[#7357FF] block mb-0.5">
                          Generated Follow-Up Question:
                        </span>
                        {item.followUpQuestion}
                      </div>
                    )}

                    {item.contradictionDetected && (
                      <div className="p-4 rounded-xl bg-[#D95757]/[0.06] border border-[#D95757]/25 space-y-2 text-xs">
                        <div className="flex items-center gap-1.5 text-[#D95757] font-semibold">
                          <GitCompare className="w-4 h-4" />
                          Contradiction Detected (Requires Human Resolution)
                        </div>
                        <p>
                          <strong>Prior:</strong>{' '}
                          {item.contradictionDetected.originalStatement}
                        </p>
                        <p>
                          <strong>New Reply:</strong>{' '}
                          {item.contradictionDetected.newResponse}
                        </p>
                        <p>
                          <strong>Resolution Question:</strong>{' '}
                          {item.contradictionDetected.resolutionQuestion}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'specification' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-5">
                  <div className="flex items-center gap-2 text-[#7357FF]">
                    <FileText className="w-5 h-5" />
                    <h2 className="font-display text-xl font-bold text-[#111111]">
                      Specification Preview (Confirmed vs. Unresolved)
                    </h2>
                  </div>
                  <p className="text-sm text-[#525252]">
                    {sample.projectSummary}
                  </p>

                  <div>
                    <h3 className="text-xs font-mono-meta uppercase tracking-wider text-[#238B64] font-semibold mb-2">
                      Confirmed Project Scope
                    </h3>
                    <ul className="space-y-2">
                      {sample.requirements
                        .filter((r) => r.status === 'confirmed')
                        .map((r) => (
                          <li
                            key={r.requirementId}
                            className="flex items-start gap-2 text-sm"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#238B64] shrink-0 mt-0.5" />
                            <span>
                              <strong>{r.title}:</strong> {r.elaboratedDescription}
                            </span>
                          </li>
                        ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#E7E7E5]">
                    <h3 className="text-xs font-mono-meta uppercase tracking-wider text-[#D95757] font-semibold mb-2">
                      Remaining Unresolved Decisions (To Be Confirmed)
                    </h3>
                    <ul className="space-y-2">
                      {sample.requirements
                        .filter((r) => r.status !== 'confirmed')
                        .map((r) => (
                          <li
                            key={r.requirementId}
                            className="flex items-start gap-2 text-sm text-[#525252]"
                          >
                            <AlertTriangle className="w-4 h-4 text-[#E7A23B] shrink-0 mt-0.5" />
                            <span>
                              <strong>{r.title}</strong> ({r.status.toUpperCase()}) — To be confirmed
                            </span>
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-4">
                  <h3 className="font-display text-lg font-bold">
                    Development Deliverables Checklist
                  </h3>
                  <p className="text-xs text-[#737373]">
                    Confirmed deliverables are visually separated from optional
                    AI suggestions.
                  </p>
                  <div className="space-y-2.5">
                    {sample.deliverablesChecklist.map((del) => {
                      const isChecked = Boolean(checkedDeliverables[del.deliverableId]);
                      return (
                        <label
                          key={del.deliverableId}
                          className="flex items-start gap-3 p-3 rounded-xl border border-[#E7E7E5] hover:bg-[#F6F6F4] cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleDeliverable(del.deliverableId)}
                            className="mt-1 accent-[#7357FF]"
                          />
                          <div className="flex-1 text-sm">
                            <span className={isChecked ? 'line-through text-[#737373]' : 'text-[#111111]'}>
                              {del.title}
                            </span>
                            <span
                              className={`block text-[11px] font-mono-meta mt-0.5 ${
                                del.sourceType === 'confirmed'
                                  ? 'text-[#238B64]'
                                  : 'text-[#7357FF]'
                              }`}
                            >
                              {del.sourceType === 'confirmed'
                                ? 'Confirmed Deliverable'
                                : 'Suggested — Requires Client Approval'}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
