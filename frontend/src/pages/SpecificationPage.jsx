import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Copy,
  Download,
  Printer,
  Share2,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { StatusBadge } from '../components/ui/Badge.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  buildSpecificationMarkdown,
  exportSpecificationToPdf,
} from '../utils/specExport.js';

export function SpecificationPage() {
  const { projectId } = useParams();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [spec, setSpec] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskType, setNewTaskType] = useState('confirmed');

  const fetchSpec = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/projects/${projectId}/specification`);
      setProject(data.project);
      setSpec(data.specification);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load specification.'));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchSpec();
  }, [fetchSpec]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post(`/projects/${projectId}/specification/generate`);
      setSpec(data.specification);
      showToast('Specification compiled from verified project records.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to compile specification.'), 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!spec) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/projects/${projectId}/specification`, {
        projectOverview: spec.projectOverview,
        confirmedScope: spec.confirmedScope,
        functionalRequirements: spec.functionalRequirements,
        nonFunctionalRequirements: spec.nonFunctionalRequirements,
        responsibilities: spec.responsibilities,
        deadlines: spec.deadlines,
        acceptanceCriteria: spec.acceptanceCriteria,
      });
      setSpec(data.specification);
      showToast('Specification edits saved.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to save changes.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDeliverable = async (delId, currentCompleted) => {
    try {
      const { data } = await api.patch(
        `/projects/${projectId}/specification/deliverables/${delId}`,
        { completed: !currentCompleted }
      );
      setSpec(data.specification);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update checklist.'), 'error');
    }
  };

  const handleAddDeliverable = async (e) => {
    e.preventDefault();
    if (newTaskTitle.trim().length < 2) return;
    try {
      const { data } = await api.post(
        `/projects/${projectId}/specification/deliverables`,
        { title: newTaskTitle.trim(), sourceType: newTaskType }
      );
      setSpec(data.specification);
      setNewTaskTitle('');
      showToast('Deliverable task added.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to add task.'), 'error');
    }
  };

  const handleDeleteDeliverable = async (delId) => {
    try {
      const { data } = await api.delete(
        `/projects/${projectId}/specification/deliverables/${delId}`
      );
      setSpec(data.specification);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to remove deliverable.'), 'error');
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildSpecificationMarkdown(spec));
      showToast('Specification copied as Markdown.', 'success');
    } catch {
      showToast('Clipboard permission denied.', 'error');
    }
  };

  const handleToggleShare = async () => {
    try {
      const { data } = await api.post(
        `/projects/${projectId}/specification/share`,
        { enable: !spec?.isShared }
      );
      setSpec((prev) => ({
        ...prev,
        isShared: data.isShared,
        shareToken: data.shareToken,
      }));
      if (data.isShared && data.shareToken) {
        const shareUrl = `${window.location.origin}/shared/${data.shareToken}`;
        await navigator.clipboard.writeText(shareUrl).catch(() => {});
        showToast('Public read-only share link enabled & copied.', 'success');
      } else {
        showToast('Public sharing disabled.', 'info');
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update sharing.'), 'error');
    }
  };

  if (loading) {
    return (
      <AppShell title="Loading Specification...">
        <div className="bg-white border border-[#E7E7E5] rounded-2xl p-10 text-center text-sm text-[#737373]">
          Loading project specification...
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell title="Specification Error">
        <div className="bg-white border border-[#D95757]/30 rounded-2xl p-8 text-center text-sm text-[#D95757]">
          {error}
        </div>
      </AppShell>
    );
  }

  if (!spec) {
    return (
      <AppShell
        title={project?.projectName || 'Project Specification'}
        subtitle="Compile confirmed requirements, unresolved decisions, and a deliverables checklist."
        actions={
          <Link
            to={`/projects/${projectId}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E7E5] text-xs font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Workspace
          </Link>
        }
      >
        <div className="bg-white border border-[#E7E7E5] rounded-3xl p-12 text-center space-y-4">
          <Sparkles className="w-8 h-8 text-[#7357FF] mx-auto" />
          <h2 className="font-display text-xl font-bold">
            Specification not generated yet
          </h2>
          <p className="text-sm text-[#737373] max-w-md mx-auto">
            BriefReady will compile only confirmed requirements into confirmed
            scope and label every remaining gap as “To be confirmed”.
          </p>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-6 py-3 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-sm font-medium disabled:opacity-60"
          >
            {generating ? 'Compiling Specification...' : 'Generate Specification Now'}
          </button>
        </div>
      </AppShell>
    );
  }

  const shareUrl =
    spec.isShared && spec.shareToken
      ? `${window.location.origin}/shared/${spec.shareToken}`
      : null;

  const deliverablesDone =
    spec.deliverables?.filter((d) => d.completed).length || 0;

  return (
    <AppShell
      title={`${spec.projectOverview?.projectName || project?.projectName} — Specification`}
      subtitle="Editable project specification · Never converts unconfirmed assumptions into scope."
      actions={
        <div className="flex flex-wrap items-center gap-2 no-print">
          <Link
            to={`/projects/${projectId}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E7E7E5] text-xs font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Workspace
          </Link>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E7E7E5] text-xs font-medium"
            title="Recompile from current requirements"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            Recompile
          </button>
          <button
            onClick={handleSaveChanges}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-xs font-medium"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Edits'}
          </button>
          <button
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E7E7E5] text-xs font-medium"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy MD
          </button>
          <button
            onClick={() => exportSpecificationToPdf(spec)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            onClick={() => window.print()}
            className="p-2 rounded-xl bg-white border border-[#E7E7E5] text-[#525252] hover:text-[#111111]"
            title="Print specification"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleToggleShare}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium ${
              spec.isShared
                ? 'bg-[#238B64]/10 border-[#238B64]/30 text-[#238B64]'
                : 'bg-white border-[#E7E7E5] text-[#525252]'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            {spec.isShared ? 'Shared' : 'Share'}
          </button>
        </div>
      }
    >
      <div className="space-y-6 print-container">
        {shareUrl && (
          <div className="bg-[#238B64]/10 border border-[#238B64]/25 rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
            <div>
              <strong className="text-[#238B64]">Read-Only Share Link Active:</strong>{' '}
              <span className="font-mono-meta text-[#111111] break-all">
                {shareUrl}
              </span>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(shareUrl);
                showToast('Share link copied.', 'success');
              }}
              className="px-3 py-1 rounded-lg bg-white border border-[#E7E7E5] font-medium"
            >
              Copy URL
            </button>
          </div>
        )}

        {/* 14.1 Project Overview (Editable) */}
        <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#7357FF] font-semibold">
              14.1 · Project Overview
            </span>
            <span className="font-mono-meta text-xs text-[#737373]">
              Category: {spec.projectOverview?.projectCategory}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#737373] mb-1">
                Project Title (Editable)
              </label>
              <input
                type="text"
                value={spec.projectOverview?.projectName || ''}
                onChange={(e) =>
                  setSpec((s) => ({
                    ...s,
                    projectOverview: {
                      ...s.projectOverview,
                      projectName: e.target.value,
                    },
                  }))
                }
                className="w-full font-display text-2xl font-bold px-3 py-2 rounded-xl border border-[#E7E7E5] focus:outline-none focus:border-[#7357FF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#737373] mb-1">
                Executive Summary (Editable)
              </label>
              <textarea
                rows={3}
                value={spec.projectOverview?.summary || ''}
                onChange={(e) =>
                  setSpec((s) => ({
                    ...s,
                    projectOverview: {
                      ...s.projectOverview,
                      summary: e.target.value,
                    },
                  }))
                }
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] leading-relaxed focus:outline-none focus:border-[#7357FF]"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-[#737373] mb-1">
                Original Client Request (Immutable Evidence)
              </p>
              <blockquote className="p-4 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] text-sm text-[#111111]">
                “{spec.projectOverview?.originalClientRequest}”
              </blockquote>
            </div>
          </div>
        </section>

        {/* 14.2 & 14.3 Confirmed Scope & Functional Requirements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-4">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#238B64] font-semibold">
              14.2 · Confirmed Project Scope ({spec.confirmedScope?.length || 0})
            </span>
            {spec.confirmedScope?.length > 0 ? (
              <div className="space-y-3">
                {spec.confirmedScope.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] space-y-1 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#238B64] shrink-0" />
                      <strong className="font-mono-meta text-xs">
                        {item.requirementId}
                      </strong>
                      <span className="font-semibold">{item.title}</span>
                    </div>
                    <p className="text-xs text-[#525252] pl-6">
                      {item.description}
                    </p>
                    <p className="text-[11px] font-mono-meta text-[#737373] pl-6">
                      Evidence: {item.evidenceQuote}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#737373]">
                No confirmed requirements yet. Verify requirements in the
                project workspace first.
              </p>
            )}
          </section>

          <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-4">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#111111] font-semibold">
              14.3 · Detailed Functional Requirements
            </span>
            {spec.functionalRequirements?.length > 0 ? (
              <div className="space-y-3">
                {spec.functionalRequirements.map((f, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-[#E7E7E5] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-meta font-semibold">
                        {f.requirementId} · {f.title}
                      </span>
                      <StatusBadge status="confirmed" />
                    </div>
                    <textarea
                      rows={2}
                      value={f.description}
                      onChange={(e) => {
                        const updated = [...spec.functionalRequirements];
                        updated[idx] = { ...f, description: e.target.value };
                        setSpec((s) => ({ ...s, functionalRequirements: updated }));
                      }}
                      className="w-full text-xs text-[#525252] p-2 rounded-lg border border-[#E7E7E5]"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#737373]">To be confirmed.</p>
            )}
          </section>
        </div>

        {/* 14.4 - 14.10 Structured Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-3">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#737373] font-semibold">
              14.4 · Non-Functional Requirements
            </span>
            {(spec.nonFunctionalRequirements || []).map((nfr, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 py-2 border-b border-[#E7E7E5] last:border-none text-xs"
              >
                <div>
                  <strong className="text-[#111111]">{nfr.category}:</strong>{' '}
                  <span className="text-[#525252]">{nfr.description}</span>
                </div>
                <span className="font-mono-meta text-[10px] px-2 py-0.5 rounded bg-[#F6F6F4] shrink-0">
                  {nfr.status}
                </span>
              </div>
            ))}
          </section>

          <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-3">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#737373] font-semibold">
              14.5 & 14.6 · Pages, Modules & User Roles
            </span>
            <div>
              <p className="text-xs font-semibold text-[#111111] mb-1.5">
                Website Pages & Features
              </p>
              {spec.websitePagesAndFeatures?.length > 0 ? (
                <ul className="space-y-1 text-xs text-[#525252] list-disc pl-4">
                  {spec.websitePagesAndFeatures.map((p, idx) => (
                    <li key={idx}>
                      <strong>{p.name}:</strong> {p.description}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#737373]">To be confirmed.</p>
              )}
            </div>
            <div className="pt-3 border-t border-[#E7E7E5]">
              <p className="text-xs font-semibold text-[#111111] mb-1.5">
                Confirmed User Roles (Never Invented)
              </p>
              {spec.userRoles?.length > 0 ? (
                <ul className="space-y-1 text-xs text-[#525252] list-disc pl-4">
                  {spec.userRoles.map((r, idx) => (
                    <li key={idx}>
                      <strong>{r.roleName}:</strong> {r.permissions}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#737373]">
                  To be confirmed — no user roles explicitly confirmed yet.
                </p>
              )}
            </div>
          </section>

          <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-3">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#737373] font-semibold">
              14.7 & 14.8 · Design, Tech & Responsibilities
            </span>
            <div className="space-y-2 text-xs">
              <p>
                <strong>Client Responsibilities:</strong>{' '}
                {spec.responsibilities?.client?.join('; ') || 'To be confirmed'}
              </p>
              <p>
                <strong>Developer Responsibilities:</strong>{' '}
                {spec.responsibilities?.developer?.join('; ') || 'To be confirmed'}
              </p>
              {spec.responsibilities?.toBeConfirmed?.length > 0 && (
                <p className="text-[#B87714]">
                  <strong>Unresolved:</strong>{' '}
                  {spec.responsibilities.toBeConfirmed.join('; ')}
                </p>
              )}
            </div>
            {spec.unapprovedSuggestions?.length > 0 && (
              <div className="pt-2 border-t border-[#E7E7E5] text-xs">
                <p className="font-semibold text-[#7357FF] mb-1">
                  Unapproved AI Suggestions (Excluded from Scope)
                </p>
                <ul className="list-disc pl-4 text-[#737373] space-y-0.5">
                  {spec.unapprovedSuggestions.map((s, idx) => (
                    <li key={idx}>
                      {s.suggestionText} ({s.status})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-3">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#737373] font-semibold">
              14.9 & 14.10 · Deadlines & Acceptance Criteria
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#737373] mb-1">
                  Expected Deadline
                </label>
                <input
                  type="text"
                  value={spec.deadlines?.expectedDeadline || 'To be confirmed'}
                  onChange={(e) =>
                    setSpec((s) => ({
                      ...s,
                      deadlines: { ...s.deadlines, expectedDeadline: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[#E7E7E5] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#737373] mb-1">
                  Budget Information
                </label>
                <input
                  type="text"
                  value={spec.deadlines?.budgetInfo || 'To be confirmed'}
                  onChange={(e) =>
                    setSpec((s) => ({
                      ...s,
                      deadlines: { ...s.deadlines, budgetInfo: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[#E7E7E5] text-xs"
                />
              </div>
            </div>
            <div className="pt-2 border-t border-[#E7E7E5] space-y-1 text-xs">
              <p className="font-semibold text-[#111111]">Acceptance Criteria</p>
              {(spec.acceptanceCriteria || []).map((a, idx) => (
                <p key={idx} className="text-[#525252]">
                  • [{a.status}] {a.criterion}
                </p>
              ))}
            </div>
          </section>
        </div>

        {/* 14.11 Remaining Unresolved Decisions */}
        <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#E7A23B]" />
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#B87714] font-semibold">
              14.11 · Remaining Unresolved Decisions ({spec.unresolvedDecisions?.length || 0})
            </span>
          </div>
          {spec.unresolvedDecisions?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {spec.unresolvedDecisions.map((u, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#E7A23B]/[0.06] border border-[#E7A23B]/25 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <strong className="font-mono-meta">{u.requirementId} · {u.title}</strong>
                    <span className="font-semibold text-[#B87714]">{u.status}</span>
                  </div>
                  <p className="text-[#525252]">{u.reason}</p>
                  <p className="text-[#111111]">
                    <strong>Question:</strong> {u.recommendedQuestion}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#238B64] font-medium">
              All extracted requirements are clarified.
            </p>
          )}
        </section>

        {/* 14.12 Development Deliverables Checklist */}
        <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-meta text-xs uppercase tracking-wider text-[#111111] font-semibold">
              14.12 · Development Deliverables Checklist ({deliverablesDone}/
              {spec.deliverables?.length || 0} completed)
            </span>
          </div>

          <div className="space-y-2">
            {(spec.deliverables || []).map((del) => (
              <div
                key={del.deliverableId}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E7E7E5] hover:bg-[#F6F6F4]"
              >
                <label className="flex items-start gap-3 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={del.completed}
                    onChange={() =>
                      handleToggleDeliverable(del.deliverableId, del.completed)
                    }
                    className="mt-1 accent-[#7357FF]"
                  />
                  <div className="text-sm">
                    <span
                      className={
                        del.completed
                          ? 'line-through text-[#737373]'
                          : 'text-[#111111] font-medium'
                      }
                    >
                      {del.title}
                    </span>
                    <span
                      className={`block text-[11px] font-mono-meta ${
                        del.sourceType === 'confirmed'
                          ? 'text-[#238B64]'
                          : 'text-[#7357FF]'
                      }`}
                    >
                      {del.deliverableId} ·{' '}
                      {del.sourceType === 'confirmed'
                        ? 'Confirmed Deliverable'
                        : 'Suggested Task (Pending Client Approval)'}
                    </span>
                  </div>
                </label>
                <button
                  onClick={() => handleDeleteDeliverable(del.deliverableId)}
                  className="p-1.5 text-[#737373] hover:text-[#D95757] no-print"
                  aria-label="Remove deliverable"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddDeliverable}
            className="flex flex-wrap gap-2 pt-2 no-print"
          >
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add custom deliverable task..."
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E7E7E5] text-xs"
            />
            <select
              value={newTaskType}
              onChange={(e) => setNewTaskType(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E7E7E5] text-xs bg-white"
            >
              <option value="confirmed">Confirmed</option>
              <option value="suggested">Suggested</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Task
            </button>
          </form>
        </section>

        {/* 14.13 Evidence & Traceability Matrix */}
        <section className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-4 overflow-x-auto">
          <span className="font-mono-meta text-xs uppercase tracking-wider text-[#737373] font-semibold">
            14.13 · Evidence & Traceability Matrix
          </span>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E7E7E5] font-mono-meta uppercase text-[#737373]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Original Wording</th>
                <th className="py-2 pr-3">Clarification Question</th>
                <th className="py-2 pr-3">Client Answer</th>
                <th className="py-2">Final Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E7E5]">
              {(spec.traceabilityMatrix || []).map((t) => (
                <tr key={t.requirementId}>
                  <td className="py-2.5 pr-3 font-mono-meta font-semibold">
                    {t.requirementId}
                  </td>
                  <td className="py-2.5 pr-3 text-[#525252]">{t.originalWording}</td>
                  <td className="py-2.5 pr-3 text-[#525252]">
                    {t.clarificationQuestion}
                  </td>
                  <td className="py-2.5 pr-3 text-[#111111]">{t.clientAnswer}</td>
                  <td className="py-2.5">
                    <StatusBadge status={t.finalStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </AppShell>
  );
}
