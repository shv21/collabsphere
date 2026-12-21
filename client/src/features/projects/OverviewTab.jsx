import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Files,
  Users,
  Sparkles,
  Edit3,
  Trash2,
  Globe,
  Lock,
  ArrowUpRight,
  Clock,
  User as UserIcon,
  Eye,
  BookOpen,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import { Input, Textarea } from '../../components/common/Input';
import { MarkdownRenderer } from '../../components/common/MarkdownRenderer';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import {
  formatDate,
  formatRelativeTime,
  getAccentGradient,
  getInitials,
} from '../../utils/format';

const ROLE_BADGE = {
  owner: 'primary',
  admin: 'warning',
  member: 'default',
  viewer: 'outline',
};

const ROLE_LABEL = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
  viewer: 'Viewer',
};

export const OverviewTab = ({ project, userRole, onProjectUpdated, onNavigateTab }) => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editName, setEditName] = useState(project.name || '');
  const [editDescription, setEditDescription] = useState(project.description || '');
  const [editIsPublic, setEditIsPublic] = useState(!!project.isPublic);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const canManage = userRole === 'owner' || userRole === 'admin';
  const isOwner = userRole === 'owner';
  const isViewer = userRole === 'viewer';
  const canOpenTabs = !isViewer;

  const membersCount = project.members?.length || project.membersCount || 1;

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      toastError('Project name is required');
      return;
    }

    try {
      setEditLoading(true);
      await api.patch(`/projects/${project._id}`, {
        name: editName.trim(),
        description: editDescription.trim(),
        isPublic: editIsPublic,
      });
      success('Project updated successfully');
      setIsEditModalOpen(false);
      onProjectUpdated();
    } catch (err) {
      toastError(err.message || 'Failed to update project');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    try {
      setDeleteLoading(true);
      await api.delete(`/projects/${project._id}`);
      success('Project deleted');
      navigate('/dashboard');
    } catch (err) {
      toastError(err.message || 'Failed to delete project');
      setDeleteLoading(false);
    }
  };

  const openEditModal = () => {
    setEditName(project.name);
    setEditDescription(project.description || '');
    setEditIsPublic(!!project.isPublic);
    setIsEditModalOpen(true);
  };

  const metrics = [
    {
      id: 'notes',
      label: 'Notes',
      value: project.notesCount ?? 0,
      icon: FileText,
      tone: 'bg-indigo-500/10 text-indigo-300 border-indigo-400/20',
    },
    {
      id: 'files',
      label: 'Files & code',
      value: project.filesCount ?? 0,
      icon: Files,
      tone: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
    },
    {
      id: 'members',
      label: 'Members',
      value: membersCount,
      icon: Users,
      tone: 'bg-amber-500/10 text-amber-300 border-amber-400/20',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {isViewer && (
        <Alert variant="info" title="Read-only public view">
          You are viewing this project as a guest. Sign in with a member account to access notes,
          files, AI tools, and activity.
        </Alert>
      )}

      {/* Project Hero Card */}
      <section className="surface-panel relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-indigo-500/[0.09] to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <span
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${getAccentGradient(
                  project._id || project.name
                )} font-display text-lg font-bold text-white shadow-glow ring-1 ring-inset ring-white/20`}
                aria-hidden="true"
              >
                {getInitials(project.name)}
              </span>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-50 sm:text-2xl">
                    {project.name}
                  </h1>
                  <Badge variant={ROLE_BADGE[userRole] || 'default'} size="xs">
                    {ROLE_LABEL[userRole] || userRole}
                  </Badge>
                  <Badge variant={project.isPublic ? 'success' : 'default'} size="xs">
                    {project.isPublic ? (
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-3 w-3" /> Public
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" /> Private
                      </span>
                    )}
                  </Badge>
                </div>

                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                  {project.description ||
                    'No description provided yet. Add one to help collaborators understand this workspace.'}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                  {project.owner?.name && (
                    <span className="inline-flex items-center gap-1.5">
                      <UserIcon className="h-3 w-3" aria-hidden="true" />
                      Owned by <span className="text-slate-300">{project.owner.name}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Created {formatDate(project.createdAt)}
                  </span>
                  {project.updatedAt && (
                    <span title={formatDate(project.updatedAt)}>
                      Updated {formatRelativeTime(project.updatedAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {canManage && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button size="sm" variant="secondary" icon={Edit3} onClick={openEditModal}>
                  Edit Details
                </Button>

                {isOwner && (
                  <Button
                    size="sm"
                    variant="danger"
                    icon={Trash2}
                    onClick={() => setIsDeleteModalOpen(true)}
                    aria-label="Delete project"
                  >
                    Delete
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Workspace Quick Metrics */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {metrics.map(({ id, label, value, icon: Icon, tone }) => {
              const interactive = canOpenTabs && typeof onNavigateTab === 'function';
              const Wrapper = interactive ? 'button' : 'div';
              return (
                <Wrapper
                  key={id}
                  {...(interactive
                    ? {
                        type: 'button',
                        onClick: () => onNavigateTab(id),
                      }
                    : {})}
                  className={`group rounded-xl border border-line bg-ink-900/60 p-3.5 text-left transition-all duration-150 ${
                    interactive
                      ? 'hover:-translate-y-0.5 hover:border-indigo-400/35 hover:bg-ink-800/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                      {label}
                    </span>
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${tone}`}
                      aria-hidden="true"
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-2">
                    <p className="font-display text-2xl font-extrabold leading-none tracking-tight text-slate-50 tabular-nums">
                      {value}
                    </p>
                    {interactive && (
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-600 transition-colors group-hover:text-indigo-300" />
                    )}
                  </div>
                </Wrapper>
              );
            })}

            {/* AI Tools tile */}
            {canOpenTabs ? (
              <button
                type="button"
                onClick={() => onNavigateTab('ai')}
                className="group relative overflow-hidden rounded-xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/[0.12] to-violet-500/[0.06] p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-400/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-indigo-200/80">
                    AI Tools
                  </span>
                  <span
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-400/25 bg-indigo-500/15 text-indigo-200"
                    aria-hidden="true"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="mt-2 flex items-end justify-between gap-2">
                  <p className="font-display text-sm font-bold leading-tight text-indigo-100">
                    README &amp; Docs
                  </p>
                  <ArrowUpRight className="h-3.5 w-3.5 text-indigo-300/60 transition-colors group-hover:text-indigo-100" />
                </div>
              </button>
            ) : (
              <div className="rounded-xl border border-line bg-ink-900/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    Visibility
                  </span>
                  <span
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-400/20 bg-sky-500/10 text-sky-300"
                    aria-hidden="true"
                  >
                    {project.isPublic ? (
                      <Globe className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </span>
                </div>
                <div className="mt-2">
                  <p className="font-display text-sm font-bold leading-tight text-slate-100">
                    {project.isPublic ? 'Public project' : 'Private project'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Project README View */}
      <section className="surface-panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line/80 bg-white/[0.015] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line-strong bg-ink-800 text-indigo-300"
              aria-hidden="true"
            >
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Project README</h2>
              <p className="font-mono text-[11px] text-slate-500">README.md</p>
            </div>
          </div>

          {canManage && (
            <Button
              size="sm"
              variant="secondary"
              icon={Sparkles}
              onClick={() => onNavigateTab('ai')}
            >
              {project.readme ? 'Regenerate / Edit' : 'Generate with AI'}
            </Button>
          )}
        </div>

        {project.readme ? (
          <div className="p-5 sm:p-6">
            <MarkdownRenderer content={project.readme} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-line-strong bg-ink-800 text-indigo-300">
              <BookOpen className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold text-slate-200">No README yet</p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
              {canManage
                ? 'Use the Gemini README generator to create structured project documentation, then save it here for your team.'
                : 'The project owner has not published a README for this project yet.'}
            </p>
            {canManage && (
              <Button
                size="sm"
                variant="primary"
                icon={Sparkles}
                className="mt-5"
                onClick={() => onNavigateTab('ai')}
              >
                Generate README
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Edit Project Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          if (!editLoading) setIsEditModalOpen(false);
        }}
        title="Edit Project Details"
        description="Update how this workspace appears to members and visitors."
      >
        <form onSubmit={handleUpdateProject} className="space-y-4">
          <Input
            label="Project name"
            id="edit-project-name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="e.g. auth-gateway-service"
            required
          />
          <Textarea
            label="Project description"
            id="edit-project-description"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            rows={3}
            placeholder="What is this project about?"
          />

          <fieldset className="space-y-2">
            <legend className="text-[13px] font-medium text-slate-300">Visibility</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer select-none items-start gap-3 rounded-xl border p-3.5 transition-all duration-150 ${
                  !editIsPublic
                    ? 'border-indigo-400/50 bg-indigo-500/10 shadow-subtle'
                    : 'border-line bg-ink-900/50 hover:border-line-strong'
                }`}
              >
                <input
                  type="radio"
                  name="editVisibility"
                  checked={!editIsPublic}
                  onChange={() => setEditIsPublic(false)}
                  className="mt-0.5 h-4 w-4 accent-indigo-500"
                />
                <span>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                    Private
                  </span>
                  <span className="mt-1 block text-[11px] leading-snug text-slate-500">
                    Only invited members can open this workspace.
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer select-none items-start gap-3 rounded-xl border p-3.5 transition-all duration-150 ${
                  editIsPublic
                    ? 'border-indigo-400/50 bg-indigo-500/10 shadow-subtle'
                    : 'border-line bg-ink-900/50 hover:border-line-strong'
                }`}
              >
                <input
                  type="radio"
                  name="editVisibility"
                  checked={editIsPublic}
                  onChange={() => setEditIsPublic(true)}
                  className="mt-0.5 h-4 w-4 accent-indigo-500"
                />
                <span>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                    <Globe className="h-3.5 w-3.5 text-emerald-300" />
                    Public
                  </span>
                  <span className="mt-1 block text-[11px] leading-snug text-slate-500">
                    Visible read-only to signed-in users and shareable by link.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          <div className="flex justify-end gap-2 border-t border-line/80 pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
              disabled={editLoading}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={editLoading}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Project Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          if (!deleteLoading) setIsDeleteModalOpen(false);
        }}
        title="Delete Project"
        description="This action cannot be undone."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-rose-400/25 bg-rose-500/[0.07] p-3.5">
            <span
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/10 text-rose-300"
              aria-hidden="true"
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
            <p className="pt-1 text-[13px] leading-relaxed text-slate-300">
              Are you sure you want to delete{' '}
              <strong className="font-semibold text-slate-50">{project.name}</strong>? All notes,
              uploaded files, and activity history will be permanently removed.
            </p>
          </div>
          <div className="flex justify-end gap-2 border-t border-line/80 pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              isLoading={deleteLoading}
              onClick={handleDeleteProject}
            >
              Delete Project
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OverviewTab;
