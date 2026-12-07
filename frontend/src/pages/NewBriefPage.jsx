import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles,
  RotateCcw,
  FileText,
  AlertTriangle,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { useToast } from '../context/ToastContext.jsx';

const CATEGORIES = [
  'E-commerce Website',
  'Portfolio Website',
  'Business Website',
  'School Management System',
  'Mobile Application',
  'Custom Software',
  'Other',
];

const SAMPLE_PROJECT = {
  projectName: 'Atelier Thread — Clothing E-Commerce Website',
  projectCategory: 'E-commerce Website',
  originalClientRequest:
    'Build a modern e-commerce website for a clothing brand. Customers should be able to browse products, add items to their cart and place orders. The website should look attractive and load quickly. We need an admin panel to manage products. The project should be completed as soon as possible.',
  projectContext: 'Initial request received from client via WhatsApp message.',
  expectedDeadline: '',
  budgetInfo: '',
};

export function NewBriefPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const [form, setForm] = useState({
    projectName: '',
    projectCategory: 'E-commerce Website',
    originalClientRequest: '',
    projectContext: '',
    expectedDeadline: '',
    budgetInfo: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [savedProjectId, setSavedProjectId] = useState(null);
  const [analysisError, setAnalysisError] = useState('');

  useEffect(() => {
    api
      .get('/templates')
      .then(({ data }) => {
        setTemplates(data.templates || []);
        const tplParam = searchParams.get('template');
        if (tplParam) {
          const match = (data.templates || []).find((t) => t.id === tplParam);
          if (match) {
            setSelectedTemplate(match);
            setForm((prev) => ({
              ...prev,
              projectName: prev.projectName || `${match.name} Project`,
              projectCategory: match.category,
              originalClientRequest: prev.originalClientRequest || match.samplePrompt,
            }));
          }
        }
      })
      .catch(() => {});

    api
      .get('/system/ai-status')
      .then(({ data }) => setAiStatus(data))
      .catch(() => {});

    if (searchParams.get('sample') === '1') {
      setForm(SAMPLE_PROJECT);
    }
  }, [searchParams]);

  const handleLoadSample = () => {
    setForm(SAMPLE_PROJECT);
    setSelectedTemplate(null);
    setAnalysisError('');
    showToast('Sample client request loaded. Click Analyse Requirements to run the live pipeline.', 'info');
  };

  const handleClear = () => {
    setForm({
      projectName: '',
      projectCategory: 'E-commerce Website',
      originalClientRequest: '',
      projectContext: '',
      expectedDeadline: '',
      budgetInfo: '',
    });
    setSelectedTemplate(null);
    setAnalysisError('');
    setSavedProjectId(null);
  };

  const handleSelectTemplate = (tplId) => {
    const match = templates.find((t) => t.id === tplId) || null;
    setSelectedTemplate(match);
    if (match) {
      setForm((prev) => ({
        ...prev,
        projectCategory: match.category,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAnalysisError('');

    if (form.projectName.trim().length < 2) {
      setAnalysisError('Please enter a project name (at least 2 characters).');
      return;
    }
    if (form.originalClientRequest.trim().length < 10) {
      setAnalysisError('Please paste the original client request (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    let projectId = savedProjectId;

    try {
      // Step 1: Always persist the original client request in MongoDB first
      if (!projectId) {
        const { data: created } = await api.post('/projects', {
          ...form,
          templateUsed: selectedTemplate?.id || null,
        });
        projectId = created.project._id;
        setSavedProjectId(projectId);
      }

      // Step 2: Run the real AI extraction, classification & ambiguity pipeline
      await api.post(`/projects/${projectId}/analyze`);
      showToast('Requirements extracted and verified against source text.', 'success');
      navigate(`/projects/${projectId}`);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to analyze requirements.');
      setAnalysisError(msg);
      showToast('Original request saved, but AI analysis encountered an issue.', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  const charCount = form.originalClientRequest.length;

  return (
    <AppShell
      title="New Client Brief"
      subtitle="Preserve the client's original wording verbatim and run structured AI extraction."
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E7E5] hover:bg-[#F6F6F4] text-xs font-medium text-[#111111]"
          >
            <FileText className="w-3.5 h-3.5 text-[#7357FF]" />
            Try Sample Project
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E7E5] hover:bg-[#F6F6F4] text-xs font-medium text-[#525252]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      }
    >
      {aiStatus && !aiStatus.configured && (
        <div className="mb-6 p-4 rounded-2xl bg-[#E7A23B]/10 border border-[#E7A23B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-[#111111]">
            <AlertTriangle className="w-4 h-4 text-[#B87714] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Live LLM API key is not configured on the backend server
              </p>
              <p className="text-[#525252] mt-0.5">
                You can save your brief to MongoDB and manage requirements manually, or set{' '}
                <code className="font-mono-meta bg-white px-1 rounded">LLM_API_KEY</code> in{' '}
                <code className="font-mono-meta bg-white px-1 rounded">backend/.env</code> for live AI extraction.{' '}
                <Link to="/demo" className="text-[#7357FF] underline font-medium">
                  View offline sample demo
                </Link>
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-[#E7E7E5] rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="project-name"
                className="block text-xs font-medium text-[#111111] mb-1.5"
              >
                Project Name *
              </label>
              <input
                id="project-name"
                type="text"
                required
                value={form.projectName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, projectName: e.target.value }))
                }
                placeholder="e.g., Atelier Thread Storefront"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm focus:outline-none focus:border-[#7357FF]"
              />
            </div>

            <div>
              <label
                htmlFor="project-category"
                className="block text-xs font-medium text-[#111111] mb-1.5"
              >
                Project Category *
              </label>
              <select
                id="project-category"
                value={form.projectCategory}
                onChange={(e) =>
                  setForm((f) => ({ ...f, projectCategory: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm bg-white focus:outline-none focus:border-[#7357FF]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="client-request"
                className="block text-xs font-medium text-[#111111]"
              >
                Original Client Request * (WhatsApp, Email, or Notes — stored verbatim)
              </label>
              <span className="font-mono-meta text-[11px] text-[#737373]">
                {charCount.toLocaleString()} / 15,000 chars
              </span>
            </div>
            <textarea
              id="client-request"
              rows={7}
              required
              maxLength={15000}
              value={form.originalClientRequest}
              onChange={(e) =>
                setForm((f) => ({ ...f, originalClientRequest: e.target.value }))
              }
              placeholder="Paste the exact message you received from your client..."
              className="w-full px-4 py-3 rounded-2xl border border-[#E7E7E5] text-sm leading-relaxed focus:outline-none focus:border-[#7357FF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label
                htmlFor="expected-deadline"
                className="block text-xs font-medium text-[#111111] mb-1.5"
              >
                Expected Deadline (Optional)
              </label>
              <input
                id="expected-deadline"
                type="text"
                value={form.expectedDeadline}
                onChange={(e) =>
                  setForm((f) => ({ ...f, expectedDeadline: e.target.value }))
                }
                placeholder="e.g., May 30 or Unspecified"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm focus:outline-none focus:border-[#7357FF]"
              />
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="budget-info"
                className="block text-xs font-medium text-[#111111] mb-1.5"
              >
                Budget Info (Optional)
              </label>
              <input
                id="budget-info"
                type="text"
                value={form.budgetInfo}
                onChange={(e) =>
                  setForm((f) => ({ ...f, budgetInfo: e.target.value }))
                }
                placeholder="e.g., $3,000 fixed"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm focus:outline-none focus:border-[#7357FF]"
              />
            </div>

            <div className="sm:col-span-1">
              <label
                htmlFor="project-template"
                className="block text-xs font-medium text-[#111111] mb-1.5"
              >
                Reference Template (Optional)
              </label>
              <select
                id="project-template"
                value={selectedTemplate?.id || ''}
                onChange={(e) => handleSelectTemplate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm bg-white focus:outline-none focus:border-[#7357FF]"
              >
                <option value="">None</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="project-context"
              className="block text-xs font-medium text-[#111111] mb-1.5"
            >
              Optional Freelancer Context / Call Notes
            </label>
            <textarea
              id="project-context"
              rows={2}
              value={form.projectContext}
              onChange={(e) =>
                setForm((f) => ({ ...f, projectContext: e.target.value }))
              }
              placeholder="Any background context (e.g., Client sells bespoke shirts in India, prefers mobile-first traffic)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm focus:outline-none focus:border-[#7357FF]"
            />
          </div>

          {analysisError && (
            <div className="p-4 rounded-2xl bg-[#D95757]/10 border border-[#D95757]/30 space-y-2.5">
              <p className="text-xs font-semibold text-[#D95757]">{analysisError}</p>
              {savedProjectId && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={`/projects/${savedProjectId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium"
                  >
                    Open Saved Project Workspace
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <span className="text-[11px] text-[#525252]">
                    Your original request was safely saved in MongoDB.
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E7E7E5]">
            <p className="text-xs text-[#737373]">
              Unresolved details stay marked <strong>Missing</strong> or{' '}
              <strong>Unclear</strong> until verified.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-sm font-medium transition-colors disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {submitting ? 'Analysing Requirements...' : 'Analyse Requirements'}
            </button>
          </div>
        </form>

        {/* Right Side Panel: Template Suggestions & Transparency Notice */}
        <aside className="lg:col-span-4 space-y-5">
          {selectedTemplate && (
            <div className="bg-white border border-[#E7E7E5] rounded-3xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#7357FF]">
                <Layers className="w-4 h-4" />
                <span className="font-mono-meta text-xs uppercase font-semibold">
                  Template Suggestions
                </span>
              </div>
              <h3 className="font-display font-bold text-base">
                {selectedTemplate.name}
              </h3>
              <p className="text-xs text-[#737373]">
                Common checklist areas to watch for (suggestions only, never
                auto-confirmed):
              </p>
              <ul className="space-y-1.5 text-xs text-[#525252] list-disc pl-4">
                {selectedTemplate.suggestedCategories.map((cat) => (
                  <li key={cat}>{cat}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white border border-[#E7E7E5] rounded-3xl p-6 space-y-3">
            <h3 className="font-display font-bold text-base text-[#111111]">
              What happens next
            </h3>
            <ol className="space-y-2.5 text-xs text-[#525252]">
              <li>
                <strong className="text-[#111111]">1. Immutable Save:</strong>{' '}
                Your client’s exact words are preserved untouched.
              </li>
              <li>
                <strong className="text-[#111111]">2. Evidence Verification:</strong>{' '}
                Every confirmed item must match a verbatim substring in the request.
              </li>
              <li>
                <strong className="text-[#111111]">3. Ambiguity Audit:</strong>{' '}
                Vague expressions are isolated with recommended questions.
              </li>
              <li>
                <strong className="text-[#111111]">4. Clarification Loop:</strong>{' '}
                Send prioritised questions, capture answers, and detect contradictions.
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
