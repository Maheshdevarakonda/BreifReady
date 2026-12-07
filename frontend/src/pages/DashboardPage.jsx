import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  FolderOpen,
  Edit3,
  Copy,
  Trash2,
  FileText,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { StatusBadge } from '../components/ui/Badge.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { DashboardSkeleton } from '../components/ui/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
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

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'needs_clarification', label: 'Needs Clarification' },
  { id: 'completed', label: 'Completed' },
];

export function DashboardPage({ projectsOnly = false }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalProjects: 0,
    confirmedRequirements: 0,
    pendingClarifications: 0,
    completedSpecifications: 0,
  });
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm] = useState({ projectName: '', projectCategory: 'Other' });
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/projects', {
        params: { search: search.trim(), status: statusFilter },
      });
      setStats(data.stats);
      setProjects(data.projects);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchProjects, 180);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const handleOpenEdit = (project) => {
    setEditingProject(project);
    setEditForm({
      projectName: project.projectName,
      projectCategory: project.projectCategory,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    setSavingEdit(true);
    try {
      await api.patch(`/projects/${editingProject._id}`, editForm);
      showToast('Project details updated.', 'success');
      setEditingProject(null);
      fetchProjects();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update project.'), 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDuplicate = async (project) => {
    try {
      const { data } = await api.post(`/projects/${project._id}/duplicate`);
      showToast(`Duplicated "${project.projectName}".`, 'success');
      fetchProjects();
      navigate(`/projects/${data.project._id}`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to duplicate project.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/projects/${deleteTarget._id}`);
      showToast('Project deleted permanently.', 'success');
      setDeleteTarget(null);
      fetchProjects();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete project.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      title={projectsOnly ? 'My Projects' : `Welcome back, ${user?.name?.split(' ')[0] || 'Builder'}`}
      subtitle={
        projectsOnly
          ? 'Search, organize, and manage all your client briefs.'
          : 'Your live requirements engineering metrics and recent project briefs.'
      }
      actions={
        <Link
          to="/new-brief"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-sm font-medium transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Create New Brief
        </Link>
      }
    >
      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-[#D95757]/10 border border-[#D95757]/25 text-sm text-[#D95757] flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Real DB-Calculated Metrics */}
      {!projectsOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#E7E7E5] rounded-2xl p-5">
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[#737373]">
              Total Projects
            </p>
            <p className="font-display text-3xl font-extrabold text-[#111111] mt-2">
              {stats.totalProjects}
            </p>
          </div>
          <div className="bg-white border border-[#E7E7E5] rounded-2xl p-5">
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[#238B64]">
              Confirmed Requirements
            </p>
            <p className="font-display text-3xl font-extrabold text-[#111111] mt-2">
              {stats.confirmedRequirements}
            </p>
          </div>
          <div className="bg-white border border-[#E7E7E5] rounded-2xl p-5">
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[#B87714]">
              Pending Clarifications
            </p>
            <p className="font-display text-3xl font-extrabold text-[#111111] mt-2">
              {stats.pendingClarifications}
            </p>
          </div>
          <div className="bg-white border border-[#E7E7E5] rounded-2xl p-5">
            <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[#7357FF]">
              Completed Specifications
            </p>
            <p className="font-display text-3xl font-extrabold text-[#111111] mt-2">
              {stats.completedSpecifications}
            </p>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-[#E7E7E5] rounded-2xl p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or category..."
            aria-label="Search projects"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E7E7E5] bg-[#F6F6F4]/60 text-sm focus:outline-none focus:bg-white focus:border-[#7357FF]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === f.id
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F6F6F4] text-[#525252] hover:bg-[#E7E7E5]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Project List */}
      {loading ? (
        <DashboardSkeleton />
      ) : projects.length === 0 ? (
        <div className="bg-white border border-[#E7E7E5] rounded-3xl p-10 sm:p-14 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#7357FF]/10 text-[#7357FF] flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#111111]">
            {search || statusFilter !== 'all'
              ? 'No matching projects found'
              : 'Create your first clarified brief'}
          </h2>
          <p className="text-sm text-[#737373] max-w-md mx-auto mt-2 leading-relaxed">
            {search || statusFilter !== 'all'
              ? 'Try clearing your search term or switching the status filter.'
              : 'Paste an informal client message, email, or WhatsApp request. BriefReady extracts confirmed requirements, spots ambiguities, and prepares client questions.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/new-brief"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7357FF] hover:bg-[#5f43eb] text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              New Client Brief
            </Link>
            <Link
              to="/new-brief?sample=1"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F6F6F4] hover:bg-[#E7E7E5] text-[#111111] text-sm font-medium"
            >
              Load Sample Project
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => {
            const metrics = project.readinessMetrics || {};
            const unresolvedCount =
              (metrics.unclearCount || 0) + (metrics.missingCount || 0);

            return (
              <div
                key={project._id}
                className="bg-white border border-[#E7E7E5] hover:border-[#111111]/25 rounded-2xl p-5 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                      <Link
                        to={`/projects/${project._id}`}
                        className="font-display text-lg font-bold text-[#111111] hover:text-[#7357FF] transition-colors truncate"
                      >
                        {project.projectName}
                      </Link>
                      <StatusBadge status={project.workflowStatus} />
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F6F6F4] border border-[#E7E7E5] text-[11px] text-[#525252]">
                        {project.projectCategory}
                      </span>
                    </div>

                    <p className="text-xs text-[#737373] line-clamp-1 mb-3">
                      {project.originalClientRequest}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                      <span className="font-mono-meta text-[#737373]">
                        Created:{' '}
                        {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-[#238B64] font-medium">
                        {metrics.confirmedCount || 0} confirmed
                      </span>
                      <span className="text-[#B87714] font-medium">
                        {unresolvedCount} unresolved
                      </span>
                      <span className="font-mono-meta text-[#111111] font-semibold">
                        Readiness: {metrics.readinessScore || 0}%
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/projects/${project._id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2a] text-white text-xs font-medium transition-colors"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      Open
                    </Link>
                    <Link
                      to={`/projects/${project._id}/specification`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F6F6F4] hover:bg-[#E7E7E5] text-[#111111] text-xs font-medium transition-colors"
                      title="Open Specification"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Spec
                    </Link>
                    <button
                      onClick={() => handleOpenEdit(project)}
                      className="p-2 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#111111] hover:bg-[#F6F6F4]"
                      title="Edit project details"
                      aria-label="Edit project details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDuplicate(project)}
                      className="p-2 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#111111] hover:bg-[#F6F6F4]"
                      title="Duplicate project"
                      aria-label="Duplicate project"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(project)}
                      className="p-2 rounded-xl border border-[#E7E7E5] text-[#525252] hover:text-[#D95757] hover:border-[#D95757]/40"
                      title="Delete project"
                      aria-label="Delete project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Metadata Modal */}
      <Modal
        open={Boolean(editingProject)}
        onClose={() => setEditingProject(null)}
        title="Edit Project Metadata"
        subtitle="Update project title or category without altering the preserved client request."
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#111111] mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={editForm.projectName}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, projectName: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E7E5] text-sm focus:outline-none focus:border-[#7357FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111111] mb-1.5">
              Category
            </label>
            <select
              value={editForm.projectCategory}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, projectCategory: e.target.value }))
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
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingProject(null)}
              className="px-4 py-2 rounded-xl bg-[#F6F6F4] text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="px-4 py-2 rounded-xl bg-[#7357FF] text-white text-sm font-medium disabled:opacity-60"
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Project?"
        message={`This will permanently delete "${deleteTarget?.projectName}", including all extracted requirements, clarification history, and specifications.`}
        confirmLabel="Delete Permanently"
        destructive
        loading={deleting}
      />
    </AppShell>
  );
}
