import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  Copy,
  Send,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  GitCompare,
  FileText,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { HighlightedRequestBox } from '../components/workspace/HighlightedRequestBox.jsx';
import { useToast } from '../context/ToastContext.jsx';

const REQ_CATEGORIES = [
  'functional',
  'non_functional',
  'feature',
  'objective',
  'scope',
  'deliverable',
  'deadline',
  'constraint',
  'client_responsibility',
  'developer_responsibility',
  'design',
  'technical',
  'user_role',
  'acceptance_criteria',
];

export function ProjectWorkspacePage() {
  const { projectId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState(
    searchParams.get('tab') || 'requirements'
  );
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedReqIds, setExpandedReqIds] = useState({});
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [elaboratingId, setElaboratingId] = useState(null);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [generatingSpec, setGeneratingSpec] = useState(false);

  // Requirement Modal (Add/Edit)
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState(null);
  const [reqForm, setReqForm] = useState({
    title: '',
    description: '',
    category: 'functional',
    status: 'unclear',
    priority: 'medium',
    elaboratedDescription: '',
  });
  const [savingReq, setSavingReq] = useState(false);
  const [deleteReqTarget, setDeleteReqTarget] = useState(null);

  // Question Modal (Add/Edit)
  const [qModalOpen, setQModalOpen] = useState(false);
  const [editingQ, setEditingQ] = useState(null);
  const [qForm, setQForm] = useState({
    requirementId: 'GENERAL',
    questionText: '',
    priority: 'high',
    reason: '',
  });
  const [savingQ, setSavingQ] = useState(false);

  // Client Answers state keyed by questionId
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [submittingAnswerId, setSubmittingAnswerId] = useState(null);

  // Contradiction resolution modal
  const [conflictModal, setConflictModal] = useState(null);
  const [resolutionText, setResolutionText] = useState('');
  const [resolutionConfirm, setResolutionConfirm] = useState(true);
  const [resolvingConflict, setResolvingConflict] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/projects/${projectId}`);
      setProject(data.project);
      setRequirements(data.requirements || []);
      setQuestions(data.questions || []);
      setHistory(data.history || []);
      const drafts = {};
      (data.questions || []).forEach((q) => {
        drafts[q.questionId] = q.answer || '';
      });
      setAnswerDrafts(drafts);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load project workspace.'));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleReanalyze = async () => {
    setAnalyzing(true);
    try {
      await api.post(`/projects/${projectId}/analyze`);
      showToast('Requirements re-analyzed and evidence verified.', 'success');
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'AI analysis failed.'), 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleOpenAddReq = () => {
    setEditingReq(null);
    setReqForm({
      title: '',
      description: '',
      category: 'functional',
      status: 'unclear',
      priority: 'medium',
      elaboratedDescription: '',
    });
    setReqModalOpen(true);
  };

  const handleOpenEditReq = (req) => {
    setEditingReq(req);
    setReqForm({
      title: req.title,
      description: req.description,
      category: req.category,
      status: req.status,
      priority: req.priority,
      elaboratedDescription: req.elaboratedDescription || '',
    });
    setReqModalOpen(true);
  };

  const handleSaveReq = async (e) => {
    e.preventDefault();
    setSavingReq(true);
    try {
      if (editingReq) {
        await api.patch(
          `/projects/${projectId}/requirements/${editingReq.requirementId}`,
          reqForm
        );
        showToast(`${editingReq.requirementId} updated.`, 'success');
      } else {
        await api.post(`/projects/${projectId}/requirements`, reqForm);
        showToast('Requirement added manually.', 'success');
      }
      setReqModalOpen(false);
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to save requirement.'), 'error');
    } finally {
      setSavingReq(false);
    }
  };

  const handleDeleteReq = async () => {
    if (!deleteReqTarget) return;
    try {
      await api.delete(
        `/projects/${projectId}/requirements/${deleteReqTarget.requirementId}`
      );
      showToast(`${deleteReqTarget.requirementId} removed.`, 'success');
      setDeleteReqTarget(null);
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete requirement.'), 'error');
    }
  };

  const handleElaborate = async (reqId) => {
    setElaboratingId(reqId);
    try {
      await api.post(`/projects/${projectId}/requirements/${reqId}/elaborate`);
      showToast('Requirement elaborated with separate suggestions.', 'success');
      await loadWorkspace();
      setExpandedReqIds((prev) => ({ ...prev, [reqId]: true }));
    } catch (err) {
      showToast(extractErrorMessage(err, 'Elaboration failed.'), 'error');
    } finally {
      setElaboratingId(null);
    }
  };

  const handleSuggestionDecision = async (reqId, sugId, status) => {
    try {
      await api.patch(
        `/projects/${projectId}/requirements/${reqId}/suggestions/${sugId}`,
        { status }
      );
      showToast(
        status === 'accepted'
          ? 'Suggestion approved for deliverables.'
          : 'Suggestion rejected.',
        'success'
      );
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update suggestion.'), 'error');
    }
  };

  const handleResolveAmbiguity = async (reqId, ambId, resolved) => {
    try {
      await api.patch(
        `/projects/${projectId}/requirements/${reqId}/ambiguities/${ambId}`,
        { resolved }
      );
      showToast(
        resolved ? 'Ambiguity marked resolved.' : 'Ambiguity reopened.',
        'success'
      );
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update ambiguity.'), 'error');
    }
  };

  const handleGenerateQuestions = async () => {
    setGeneratingQuestions(true);
    try {
      await api.post(`/projects/${projectId}/questions/generate`);
      showToast('Generated prioritised clarification questions.', 'success');
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not generate questions.'), 'error');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handleOpenAddQuestion = () => {
    setEditingQ(null);
    setQForm({
      requirementId: requirements[0]?.requirementId || 'GENERAL',
      questionText: '',
      priority: 'high',
      reason: '',
    });
    setQModalOpen(true);
  };

  const handleOpenEditQuestion = (q) => {
    setEditingQ(q);
    setQForm({
      requirementId: q.requirementId,
      questionText: q.questionText,
      priority: q.priority,
      reason: q.reason || '',
    });
    setQModalOpen(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setSavingQ(true);
    try {
      if (editingQ) {
        await api.patch(
          `/projects/${projectId}/questions/${editingQ.questionId}`,
          qForm
        );
        showToast(`${editingQ.questionId} updated.`, 'success');
      } else {
        await api.post(`/projects/${projectId}/questions`, qForm);
        showToast('Clarification question added.', 'success');
      }
      setQModalOpen(false);
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to save question.'), 'error');
    } finally {
      setSavingQ(false);
    }
  };

  const handleMarkSent = async (qId) => {
    try {
      await api.patch(`/projects/${projectId}/questions/${qId}`, {
        answerStatus: 'sent',
      });
      showToast(`${qId} marked as sent to client.`, 'success');
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update status.'), 'error');
    }
  };

  const handleDeleteQuestion = async (qId) => {
    try {
      await api.delete(`/projects/${projectId}/questions/${qId}`);
      showToast(`${qId} deleted.`, 'success');
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete question.'), 'error');
    }
  };

  const handleCopyText = async (text, label = 'Copied to clipboard.') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label, 'success');
    } catch {
      showToast('Clipboard permission denied by browser.', 'error');
    }
  };

  const handleCopyAllQuestions = () => {
    const activeQs = questions.filter((q) =>
      ['pending', 'sent', 'needs_followup', 'contradiction'].includes(q.answerStatus)
    );
    const list = (activeQs.length > 0 ? activeQs : questions)
      .map(
        (q, i) =>
          `${i + 1}. [${q.priority.toUpperCase()}] (${q.requirementId}) ${q.questionText}`
      )
      .join('\n');
    handleCopyText(list, 'All clarification questions copied.');
  };

  const handleSubmitAnswer = async (qId) => {
    const answer = (answerDrafts[qId] || '').trim();
    if (answer.length < 2) {
      showToast('Please enter the client reply first.', 'warning');
      return;
    }
    setSubmittingAnswerId(qId);
    try {
      const { data } = await api.post(
        `/projects/${projectId}/questions/${qId}/answer`,
        { answer }
      );
      const cls = data.historyEntry?.AIAnalysis?.classification;
      if (cls === 'contradictory') {
        showToast(
          'Contradiction detected! Review conflict resolution panel.',
          'warning'
        );
      } else if (data.followUpQuestion) {
        showToast('Answer analyzed — follow-up question generated.', 'info');
      } else if (cls === 'complete') {
        showToast('Answer clarified the requirement!', 'success');
      } else {
        showToast('Answer recorded and analyzed.', 'info');
      }
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to analyze answer.'), 'error');
    } finally {
      setSubmittingAnswerId(null);
    }
  };

  const handleClosePending = async (qId) => {
    try {
      await api.post(`/projects/${projectId}/questions/${qId}/close-pending`);
      showToast(`${qId} closed with pending status.`, 'info');
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to close question.'), 'error');
    }
  };

  const handleResolveConflict = async (e) => {
    e.preventDefault();
    if (!conflictModal) return;
    setResolvingConflict(true);
    try {
      await api.post(
        `/projects/${projectId}/contradictions/${conflictModal._id}/resolve`,
        {
          resolutionChoice: resolutionText,
          updatedStatus: resolutionConfirm ? 'confirmed' : 'unclear',
        }
      );
      showToast('Contradiction resolved and recorded.', 'success');
      setConflictModal(null);
      setResolutionText('');
      await loadWorkspace();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to resolve contradiction.'), 'error');
    } finally {
      setResolvingConflict(false);
    }
  };

  const handleGenerateSpecification = async () => {
    setGeneratingSpec(true);
    try {
      await api.post(`/projects/${projectId}/specification/generate`);
      showToast('Specification compiled successfully.', 'success');
      navigate(`/projects/${projectId}/specification`);
    } catch (err) {
      showToast(
        extractErrorMessage(err, 'Could not generate specification.'),
        'error'
      );
    } finally {
      setGeneratingSpec(false);
    }
  };

  // Derived collections
  const confirmedReqs = requirements.filter((r) => r.status === 'confirmed');
  const unclearReqs = requirements.filter((r) => r.status === 'unclear');
  const missingReqs = requirements.filter((r) => r.status === 'missing');

  const filteredReqs = requirements.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter
  );

  const allAmbiguities = requirements.flatMap((r) =>
    (r.ambiguities || []).map((a) => ({
      ...a,
      requirementId: r.requirementId,
      requirementTitle: r.title,
    }))
  );

  const unresolvedConflicts = history.filter((h) =>
    (h.detectedContradictions || []).some((c) => !c.resolved)
  );

  const metrics = project?.readinessMetrics || {};

  if (loading) {
    return (
      <AppShell title="Loading Workspace...">
        <div className="bg-white border border-[#E7E7E5] rounded-2xl p-10 text-center text-sm text-[#737373]">
          Loading project workspace...
        </div>
      </AppShell>
    );
  }

  if (error || !project) {
    return (
      <AppShell title="Workspace Unavailable">
        <div className="bg-white border border-[#D95757]/30 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-[#D95757]">{error || 'Project not found.'}</p>
          <Link
            to="/dashboard"
            className="inline-block px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium"
          >
            Back to Dashboard
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={project.projectName}
      subtitle={`${project.projectCategory} · Documented Readiness: ${metrics.readinessScore || 0}%`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={project.workflowStatus} />
          <button
            onClick={handleReanalyze}
            disabled={analyzing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E7E5] hover:bg-[#F6F6F4] text-xs font-medium text-[#111111] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${analyzing ? 'animate-spin' : ''}`} />
            {analyzing ? 'Analysing...' : 'Analyse Brief'}
          </button>
          <button
            onClick={handleGenerateSpecification}
            disabled={generatingSpec || requirements.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-xs font-medium disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5" />
            {generatingSpec ? 'Compiling...' : 'Generate Specification'}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Critical Readiness Warning Banner */}
        {requirements.length > 0 && !metrics.isReadyForBuild && (
          <div className="p-4 rounded-2xl bg-[#E7A23B]/10 border border-[#E7A23B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-[#111111]">
              <ShieldAlert className="w-4 h-4 text-[#B87714] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Not Yet Build-Ready — {metrics.criticalUnresolvedCount || 0} critical unresolved,{' '}
                  {metrics.missingCount || 0} missing, {metrics.unclearCount || 0} unclear requirements
                </p>
                <p className="text-[#525252] mt-0.5">
                  Unresolved items stay marked “To be confirmed” until clarified by
                  the client or manually verified.
                </p>
              </div>
            </div>
            <button
              onClick={() => switchTab('clarification')}
              className="shrink-0 px-3.5 py-1.5 rounded-xl bg-[#111111] text-white text-xs font-medium"
            >
              Resolve Questions ({metrics.pendingQuestionsCount || 0})
            </button>
          </div>
        )}

        {/* Preserved Original Client Request */}
        <HighlightedRequestBox
          originalText={project.originalClientRequest}
          activeHighlight={activeHighlight}
          ambiguities={allAmbiguities}
        />

        {/* Workspace Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            {
              id: 'requirements',
              label: `Requirements (${requirements.length})`,
            },
            {
              id: 'ambiguity',
              label: `Ambiguity Review (${allAmbiguities.length})`,
            },
            {
              id: 'clarification',
              label: `Clarification Loop (${questions.length})`,
              alert: unresolvedConflicts.length > 0,
            },
            {
              id: 'readiness',
              label: `Readiness & Traceability (${metrics.readinessScore || 0}%)`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => switchTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap border transition-all inline-flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#525252] border-[#E7E7E5] hover:bg-[#F6F6F4]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.alert && (
                <span className="w-2 h-2 rounded-full bg-[#D95757]" />
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: REQUIREMENTS & EVIDENCE */}
        {activeTab === 'requirements' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: `All (${requirements.length})` },
                  { id: 'confirmed', label: `Confirmed (${confirmedReqs.length})`, color: 'text-[#238B64]' },
                  { id: 'unclear', label: `Unclear (${unclearReqs.length})`, color: 'text-[#B87714]' },
                  { id: 'missing', label: `Missing (${missingReqs.length})`, color: 'text-[#D95757]' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      statusFilter === f.id
                        ? 'bg-white border-[#111111] text-[#111111] shadow-xs'
                        : 'bg-white/70 border-[#E7E7E5] text-[#737373] hover:bg-white'
                    }`}
                  >
                    <span className={f.color || ''}>{f.label}</span>
                  </button>
                ))}
              </div>

              <button
                onClick={handleOpenAddReq}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E7E5] hover:bg-[#F6F6F4] text-xs font-medium text-[#111111]"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Requirement
              </button>
            </div>

            {requirements.length === 0 ? (
              <div className="bg-white border border-[#E7E7E5] rounded-3xl p-10 text-center space-y-3">
                <Sparkles className="w-7 h-7 text-[#7357FF] mx-auto" />
                <h3 className="font-display text-lg font-bold">
                  No extracted requirements yet
                </h3>
                <p className="text-xs text-[#737373] max-w-md mx-auto">
                  Click “Analyse Brief” above to run AI extraction and evidence
                  verification, or add requirements manually.
                </p>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    onClick={handleReanalyze}
                    disabled={analyzing}
                    className="px-4 py-2 rounded-xl bg-[#7357FF] text-white text-xs font-medium"
                  >
                    {analyzing ? 'Analysing...' : 'Analyse Brief'}
                  </button>
                  <button
                    onClick={handleOpenAddReq}
                    className="px-4 py-2 rounded-xl bg-[#F6F6F4] text-[#111111] text-xs font-medium"
                  >
                    Add Manually
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReqs.map((req) => {
                  const isExpanded = Boolean(expandedReqIds[req.requirementId]);
                  return (
                    <div
                      key={req.requirementId}
                      className="bg-white border border-[#E7E7E5] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-meta text-xs font-semibold text-[#737373]">
                              {req.requirementId}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#F6F6F4] text-[11px] font-mono-meta text-[#525252]">
                              {req.category}
                            </span>
                            <PriorityBadge priority={req.priority} />
                            <StatusBadge status={req.status} />
                            {req.userModified && (
                              <span className="text-[11px] font-mono-meta text-[#7357FF]">
                                · User-reviewed
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-base font-bold text-[#111111]">
                            {req.title}
                          </h3>
                          <p className="text-sm text-[#525252]">
                            {req.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleElaborate(req.requirementId)}
                            disabled={elaboratingId === req.requirementId}
                            className="px-3 py-1.5 rounded-xl bg-[#7357FF]/10 hover:bg-[#7357FF]/15 text-[#7357FF] text-xs font-medium disabled:opacity-50"
                            title="Generate AI elaboration & suggestions"
                          >
                            {elaboratingId === req.requirementId
                              ? 'Elaborating...'
                              : 'Elaborate'}
                          </button>
                          <button
                            onClick={() => handleOpenEditReq(req)}
                            className="p-1.5 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#111111]"
                            aria-label={`Edit ${req.requirementId}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteReqTarget(req)}
                            className="p-1.5 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#D95757]"
                            aria-label={`Delete ${req.requirementId}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              setExpandedReqIds((p) => ({
                                ...p,
                                [req.requirementId]: !isExpanded,
                              }))
                            }
                            className="p-1.5 rounded-xl bg-[#F6F6F4] text-[#111111]"
                            aria-label="Toggle requirement details"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Evidence Preview */}
                      {req.status === 'missing' ? (
                        <p className="text-xs font-mono-meta text-[#D95757]">
                          Evidence: No supporting statement found in original request.
                        </p>
                      ) : req.sourceEvidence?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {req.sourceEvidence.map((ev, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setActiveHighlight(ev)}
                              className={`text-left text-xs px-3 py-1.5 rounded-xl border transition-colors ${
                                ev.verified
                                  ? 'bg-[#A6E7D5]/30 border-[#238B64]/25 text-[#111111]'
                                  : 'bg-[#E7A23B]/15 border-[#E7A23B]/35 text-[#B87714]'
                              }`}
                            >
                              <span className="font-mono-meta font-semibold mr-1.5">
                                {ev.verified ? 'VERIFIED QUOTE:' : 'UNVERIFIED:'}
                              </span>
                              “{ev.quote}”
                            </button>
                          ))}
                        </div>
                      ) : null}

                      {isExpanded && (
                        <div className="pt-3 border-t border-[#E7E7E5] space-y-3 text-xs">
                          {req.explanation && (
                            <div>
                              <span className="font-semibold text-[#111111]">
                                Analyst Explanation:{' '}
                              </span>
                              <span className="text-[#525252]">
                                {req.explanation}
                              </span>
                            </div>
                          )}

                          {req.elaboratedDescription && (
                            <div className="p-3.5 rounded-xl bg-[#7357FF]/[0.05] border border-[#7357FF]/15">
                              <span className="font-semibold text-[#7357FF] block mb-1">
                                AI Elaborated Description (Separate from verbatim wording):
                              </span>
                              <p className="text-[#111111] leading-relaxed">
                                {req.elaboratedDescription}
                              </p>
                            </div>
                          )}

                          {req.suggestions?.length > 0 && (
                            <div className="space-y-2">
                              <p className="font-mono-meta uppercase text-[11px] text-[#737373]">
                                Optional AI Suggestions (Never added to scope automatically)
                              </p>
                              {req.suggestions.map((sug) => (
                                <div
                                  key={sug.suggestionId}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5]"
                                >
                                  <div>
                                    <p className="text-[#111111] font-medium">
                                      {sug.text}
                                    </p>
                                    {sug.rationale && (
                                      <p className="text-[#737373] mt-0.5">
                                        {sug.rationale}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      onClick={() =>
                                        handleSuggestionDecision(
                                          req.requirementId,
                                          sug.suggestionId,
                                          'accepted'
                                        )
                                      }
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 ${
                                        sug.status === 'accepted'
                                          ? 'bg-[#238B64] text-white'
                                          : 'bg-white border border-[#E7E7E5] text-[#238B64]'
                                      }`}
                                    >
                                      <Check className="w-3 h-3" />
                                      Accept
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleSuggestionDecision(
                                          req.requirementId,
                                          sug.suggestionId,
                                          'rejected'
                                        )
                                      }
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 ${
                                        sug.status === 'rejected'
                                          ? 'bg-[#D95757] text-white'
                                          : 'bg-white border border-[#E7E7E5] text-[#D95757]'
                                      }`}
                                    >
                                      <X className="w-3 h-3" />
                                      Reject
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AMBIGUITY REVIEW */}
        {activeTab === 'ambiguity' && (
          <div className="space-y-4">
            {allAmbiguities.length === 0 ? (
              <div className="bg-white border border-[#E7E7E5] rounded-3xl p-10 text-center">
                <CheckCircle2 className="w-7 h-7 text-[#238B64] mx-auto mb-2" />
                <p className="font-display font-bold text-base">
                  No ambiguous phrases flagged
                </p>
                <p className="text-xs text-[#737373] mt-1">
                  Run “Analyse Brief” if you haven’t analyzed the request yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {allAmbiguities.map((amb) => (
                  <div
                    key={amb.ambiguityId}
                    className={`bg-white border rounded-2xl p-6 space-y-3 ${
                      amb.resolved ? 'border-[#238B64]/30 opacity-75' : 'border-[#E7E7E5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-meta text-xs text-[#737373]">
                        {amb.ambiguityId} · {amb.requirementId} · {amb.location}
                      </span>
                      <StatusBadge
                        status={amb.resolved ? 'clarified' : 'unclear'}
                        label={amb.resolved ? 'Resolved' : 'Ambiguous'}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="font-display text-xl font-bold text-[#111111]">
                        “{amb.phrase}”
                      </p>
                      {typeof amb.startIndex === 'number' && (
                        <button
                          onClick={() =>
                            setActiveHighlight({
                              startIndex: amb.startIndex,
                              endIndex: amb.endIndex,
                            })
                          }
                          className="text-xs text-[#7357FF] hover:underline"
                        >
                          Highlight in text
                        </button>
                      )}
                    </div>

                    <div className="text-xs space-y-1.5 text-[#525252]">
                      <p>
                        <strong className="text-[#111111]">Why ambiguous:</strong>{' '}
                        {amb.whyAmbiguous}
                      </p>
                      <p>
                        <strong className="text-[#111111]">Missing info:</strong>{' '}
                        {amb.missingInfo}
                      </p>
                    </div>

                    {amb.possibleInterpretations?.length > 0 && (
                      <div className="p-3 rounded-xl bg-[#F6F6F4] text-xs space-y-1">
                        <p className="font-mono-meta text-[10px] uppercase text-[#737373]">
                          Possible Interpretations (Not Client-Approved)
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 text-[#525252]">
                          {amb.possibleInterpretations.map((p, idx) => (
                            <li key={idx}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-[#7357FF]/[0.05] border border-[#7357FF]/15 text-xs">
                      <span className="font-semibold text-[#7357FF] block mb-0.5">
                        Recommended Clarification Question:
                      </span>
                      {amb.recommendedQuestion}
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() =>
                          handleResolveAmbiguity(
                            amb.requirementId,
                            amb.ambiguityId,
                            !amb.resolved
                          )
                        }
                        className="px-3.5 py-1.5 rounded-xl border border-[#E7E7E5] hover:bg-[#F6F6F4] text-xs font-medium"
                      >
                        {amb.resolved ? 'Reopen Ambiguity' : 'Mark Resolved'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CLARIFICATION LOOP & CONTRADICTIONS */}
        {activeTab === 'clarification' && (
          <div className="space-y-6">
            {/* Unresolved Contradictions Alert */}
            {unresolvedConflicts.length > 0 && (
              <div className="space-y-3">
                {unresolvedConflicts.map((hist) =>
                  hist.detectedContradictions
                    .filter((c) => !c.resolved)
                    .map((c, idx) => (
                      <div
                        key={`${hist._id}-${idx}`}
                        className="bg-[#D95757]/[0.06] border border-[#D95757]/30 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 text-xs">
                          <div className="inline-flex items-center gap-1.5 text-[#D95757] font-semibold">
                            <GitCompare className="w-4 h-4" />
                            <span>
                              Contradiction Detected on {hist.requirementId} (
                              {hist.questionId})
                            </span>
                          </div>
                          <p>
                            <strong>Original Statement:</strong> {c.originalStatement}
                          </p>
                          <p>
                            <strong>New Client Response:</strong> {c.newResponse}
                          </p>
                          <p className="text-[#525252]">{c.explanation}</p>
                        </div>
                        <button
                          onClick={() => {
                            setConflictModal(hist);
                            setResolutionText(c.newResponse);
                          }}
                          className="shrink-0 px-4 py-2 rounded-xl bg-[#D95757] text-white text-xs font-medium hover:bg-[#c14646]"
                        >
                          Resolve Conflict
                        </button>
                      </div>
                    ))
                )}
              </div>
            )}

            {/* Question Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleGenerateQuestions}
                  disabled={generatingQuestions}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-xs font-medium disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {generatingQuestions
                    ? 'Generating...'
                    : 'Generate AI Questions'}
                </button>
                <button
                  onClick={handleOpenAddQuestion}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E7E5] hover:bg-[#F6F6F4] text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Question
                </button>
              </div>
              {questions.length > 0 && (
                <button
                  onClick={handleCopyAllQuestions}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E7E5] hover:bg-[#F6F6F4] text-xs font-medium"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy All Questions
                </button>
              )}
            </div>

            {/* Question Cards */}
            {questions.length === 0 ? (
              <div className="bg-white border border-[#E7E7E5] rounded-3xl p-10 text-center">
                <HelpCircle className="w-7 h-7 text-[#7357FF] mx-auto mb-2" />
                <p className="font-display font-bold text-base">
                  No clarification questions yet
                </p>
                <p className="text-xs text-[#737373] mt-1">
                  Generate questions from your unclear/missing requirements or add
                  your own.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {questions.map((q) => (
                  <div
                    key={q.questionId}
                    className="bg-white border border-[#E7E7E5] rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-meta text-xs font-semibold text-[#737373]">
                            {q.questionId} → {q.requirementId}
                          </span>
                          <PriorityBadge priority={q.priority} />
                          <StatusBadge status={q.answerStatus} />
                          <span className="font-mono-meta text-[11px] text-[#737373]">
                            Round {q.roundNumber || 1}/{project.maxFollowUpRounds || 3}
                          </span>
                          {q.parentQuestionId && (
                            <span className="text-[11px] text-[#7357FF] font-mono-meta">
                              Follow-up to {q.parentQuestionId}
                            </span>
                          )}
                        </div>
                        <p className="font-display text-base font-bold text-[#111111]">
                          {q.questionText}
                        </p>
                        {q.reason && (
                          <p className="text-xs text-[#737373]">
                            Reason: {q.reason}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() =>
                            handleCopyText(q.questionText, `${q.questionId} copied.`)
                          }
                          className="p-2 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#111111]"
                          title="Copy question"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {q.answerStatus === 'pending' && (
                          <button
                            onClick={() => handleMarkSent(q.questionId)}
                            className="px-2.5 py-1.5 rounded-xl border border-[#E7E7E5] text-xs text-[#7357FF] hover:bg-[#7357FF]/5 inline-flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" />
                            Mark Sent
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenEditQuestion(q)}
                          className="p-2 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#111111]"
                          title="Edit question"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.questionId)}
                          className="p-2 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#D95757]"
                          title="Delete question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Client Answer Entry */}
                    <div className="pt-3 border-t border-[#E7E7E5] space-y-2.5">
                      <label
                        htmlFor={`answer-${q.questionId}`}
                        className="block text-xs font-medium text-[#111111]"
                      >
                        Client Response
                      </label>
                      <textarea
                        id={`answer-${q.questionId}`}
                        rows={2}
                        value={answerDrafts[q.questionId] ?? ''}
                        onChange={(e) =>
                          setAnswerDrafts((prev) => ({
                            ...prev,
                            [q.questionId]: e.target.value,
                          }))
                        }
                        placeholder="Paste or type the client's reply (e.g. 'Stripe for USD payments' or 'Any popular gateway')..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm focus:outline-none focus:border-[#7357FF]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleClosePending(q.questionId)}
                          className="text-xs text-[#737373] hover:text-[#111111] underline"
                        >
                          Close manually as Pending
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSubmitAnswer(q.questionId)}
                          disabled={submittingAnswerId === q.questionId}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2a] text-white text-xs font-medium disabled:opacity-50"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#A6E7D5]" />
                          {submittingAnswerId === q.questionId
                            ? 'Analysing Answer...'
                            : 'Submit & Analyse Answer'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Clarification History Log */}
            {history.length > 0 && (
              <div className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-base font-bold">
                  Clarification Audit History ({history.length})
                </h3>
                <div className="space-y-3">
                  {history.map((h) => (
                    <div
                      key={h._id}
                      className="p-4 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-meta font-semibold">
                          {h.questionId} · {h.requirementId} · Round {h.roundNumber}
                        </span>
                        <StatusBadge status={h.AIAnalysis?.classification} />
                      </div>
                      <p>
                        <strong>Q:</strong> {h.originalQuestion}
                      </p>
                      <p>
                        <strong>Client Reply:</strong> “{h.clientAnswer}”
                      </p>
                      <p className="text-[#525252]">
                        <strong>AI Analysis:</strong> {h.AIAnalysis?.reasoning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: READINESS & TRACEABILITY */}
        {activeTab === 'readiness' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white border border-[#E7E7E5] rounded-2xl p-6">
                <p className="font-mono-meta text-xs uppercase text-[#737373]">
                  Documented Readiness Score
                </p>
                <p className="font-display text-5xl font-extrabold text-[#111111] mt-2">
                  {metrics.readinessScore || 0}%
                </p>
                <p className="text-xs text-[#737373] mt-3 leading-relaxed">
                  {metrics.formulaDescription}
                </p>
              </div>

              <div className="md:col-span-2 bg-white border border-[#E7E7E5] rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-xs text-[#737373] block">Total</span>
                  <strong className="font-display text-2xl">
                    {metrics.totalRequirements || 0}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#238B64] block">Confirmed</span>
                  <strong className="font-display text-2xl text-[#238B64]">
                    {metrics.confirmedCount || 0}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#B87714] block">Unclear</span>
                  <strong className="font-display text-2xl text-[#B87714]">
                    {metrics.unclearCount || 0}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#D95757] block">Missing</span>
                  <strong className="font-display text-2xl text-[#D95757]">
                    {metrics.missingCount || 0}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#D95757] block">Critical Blockers</span>
                  <strong className="font-display text-2xl text-[#D95757]">
                    {metrics.criticalUnresolvedCount || 0}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-[#7357FF] block">Pending Questions</span>
                  <strong className="font-display text-2xl text-[#7357FF]">
                    {metrics.pendingQuestionsCount || 0}
                  </strong>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E7E7E5] rounded-2xl p-6 overflow-x-auto">
              <h3 className="font-display text-base font-bold mb-4">
                Live Requirement Provenance Preview
              </h3>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E7E5] text-[#737373] font-mono-meta uppercase">
                    <th className="py-2.5 pr-4">ID</th>
                    <th className="py-2.5 pr-4">Requirement</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Source Evidence / Trace</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E7E5]">
                  {requirements.map((r) => (
                    <tr key={r.requirementId}>
                      <td className="py-3 pr-4 font-mono-meta font-semibold">
                        {r.requirementId}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#111111]">
                        {r.title}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-3 text-[#525252]">
                        {r.sourceEvidence?.length > 0
                          ? r.sourceEvidence.map((e) => `“${e.quote}”`).join(', ')
                          : r.status === 'missing'
                          ? 'No evidence in original request'
                          : r.explanation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Requirement Modal */}
      <Modal
        open={reqModalOpen}
        onClose={() => setReqModalOpen(false)}
        title={editingReq ? `Edit ${editingReq.requirementId}` : 'Add Requirement'}
        subtitle="Manual modifications are recorded as user-reviewed."
      >
        <form onSubmit={handleSaveReq} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Title</label>
            <input
              type="text"
              required
              value={reqForm.title}
              onChange={(e) => setReqForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7E7E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={reqForm.description}
              onChange={(e) =>
                setReqForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7E7E5] text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select
                value={reqForm.status}
                onChange={(e) =>
                  setReqForm((f) => ({ ...f, status: e.target.value }))
                }
                className="w-full px-2.5 py-2 rounded-xl border border-[#E7E7E5] text-xs bg-white"
              >
                <option value="confirmed">Confirmed</option>
                <option value="unclear">Unclear</option>
                <option value="missing">Missing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Priority</label>
              <select
                value={reqForm.priority}
                onChange={(e) =>
                  setReqForm((f) => ({ ...f, priority: e.target.value }))
                }
                className="w-full px-2.5 py-2 rounded-xl border border-[#E7E7E5] text-xs bg-white"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                value={reqForm.category}
                onChange={(e) =>
                  setReqForm((f) => ({ ...f, category: e.target.value }))
                }
                className="w-full px-2.5 py-2 rounded-xl border border-[#E7E7E5] text-xs bg-white"
              >
                {REQ_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {editingReq && (
            <div>
              <label className="block text-xs font-medium mb-1">
                Elaborated Description (Optional)
              </label>
              <textarea
                rows={2}
                value={reqForm.elaboratedDescription}
                onChange={(e) =>
                  setReqForm((f) => ({
                    ...f,
                    elaboratedDescription: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E7E7E5] text-sm"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReqModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#F6F6F4] text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingReq}
              className="px-4 py-2 rounded-xl bg-[#7357FF] text-white text-sm font-medium"
            >
              {savingReq ? 'Saving...' : 'Save Requirement'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Question Modal */}
      <Modal
        open={qModalOpen}
        onClose={() => setQModalOpen(false)}
        title={editingQ ? `Edit ${editingQ.questionId}` : 'Add Clarification Question'}
      >
        <form onSubmit={handleSaveQuestion} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">
                Related Requirement
              </label>
              <select
                value={qForm.requirementId}
                onChange={(e) =>
                  setQForm((f) => ({ ...f, requirementId: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#E7E7E5] text-xs bg-white"
              >
                <option value="GENERAL">GENERAL</option>
                {requirements.map((r) => (
                  <option key={r.requirementId} value={r.requirementId}>
                    {r.requirementId} · {r.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Priority</label>
              <select
                value={qForm.priority}
                onChange={(e) =>
                  setQForm((f) => ({ ...f, priority: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#E7E7E5] text-xs bg-white"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Question</label>
            <textarea
              rows={3}
              required
              minLength={5}
              value={qForm.questionText}
              onChange={(e) =>
                setQForm((f) => ({ ...f, questionText: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7E7E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              Reason / Impact
            </label>
            <input
              type="text"
              value={qForm.reason}
              onChange={(e) => setQForm((f) => ({ ...f, reason: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7E7E5] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#F6F6F4] text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingQ}
              className="px-4 py-2 rounded-xl bg-[#7357FF] text-white text-sm font-medium"
            >
              {savingQ ? 'Saving...' : 'Save Question'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Contradiction Resolution Modal */}
      <Modal
        open={Boolean(conflictModal)}
        onClose={() => setConflictModal(null)}
        title="Resolve Client Contradiction"
        subtitle="BriefReady never auto-picks one statement over another. Enter the client-confirmed decision."
      >
        <form onSubmit={handleResolveConflict} className="space-y-4">
          <textarea
            rows={3}
            required
            value={resolutionText}
            onChange={(e) => setResolutionText(e.target.value)}
            placeholder="State the final client-confirmed requirement..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm"
          />
          <label className="flex items-center gap-2 text-xs text-[#111111]">
            <input
              type="checkbox"
              checked={resolutionConfirm}
              onChange={(e) => setResolutionConfirm(e.target.checked)}
              className="accent-[#7357FF]"
            />
            <span>Mark linked requirement as Confirmed after resolution</span>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConflictModal(null)}
              className="px-4 py-2 rounded-xl bg-[#F6F6F4] text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resolvingConflict}
              className="px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium"
            >
              {resolvingConflict ? 'Saving...' : 'Confirm Resolution'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Requirement Confirm */}
      <ConfirmDialog
        open={Boolean(deleteReqTarget)}
        onClose={() => setDeleteReqTarget(null)}
        onConfirm={handleDeleteReq}
        title="Delete Requirement?"
        message={`Remove ${deleteReqTarget?.requirementId} ("${deleteReqTarget?.title}") from this project?`}
        confirmLabel="Delete"
        destructive
      />
    </AppShell>
  );
}
