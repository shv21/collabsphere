import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Alert } from '../components/common/Alert';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { copyText } from '../utils/clipboard';
import { Copy, Check, Globe, Lock, ArrowLeft, ExternalLink } from 'lucide-react';

// Tab subcomponents
import { OverviewTab } from '../features/projects/OverviewTab';
import { NotesTab } from '../features/notes/NotesTab';
import { FilesTab } from '../features/files/FilesTab';
import { AIToolsTab } from '../features/ai/AIToolsTab';
import { MembersTab } from '../features/projects/MembersTab';
import { ActivityTab } from '../features/activity/ActivityTab';

const ALL_TABS = ['overview', 'notes', 'files', 'ai', 'members', 'activity'];

export const ProjectWorkspacePage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { success, error: toastError } = useToast();

  const [project, setProject] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Share modal state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef(null);

  const requestedTab = searchParams.get('tab') || 'overview';
  // Viewers only get the sanitized project overview; private tabs are hidden.
  const activeTab =
    userRole === 'viewer'
      ? 'overview'
      : ALL_TABS.includes(requestedTab)
      ? requestedTab
      : 'overview';

  const setActiveTab = useCallback(
    (tab) => {
      const next = new URLSearchParams(searchParams);
      if (tab === 'overview') next.delete('tab');
      else next.set('tab', tab);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Fetch project details
  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/projects/${projectId}`);
      setProject(res.project);
      setUserRole(res.currentUserRole);
      setCurrentUserId(res.currentUserId || null);
    } catch (err) {
      setError(err.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  // Reset transient UI state when switching between projects.
  useEffect(() => {
    setCopied(false);
    setIsShareModalOpen(false);
    clearTimeout(copiedTimerRef.current);
  }, [projectId]);

  useEffect(() => () => clearTimeout(copiedTimerRef.current), []);

  // Handle Share Toggle
  const handleToggleShare = async (enable) => {
    try {
      setShareLoading(true);
      if (enable) {
        const res = await api.post(`/projects/${projectId}/share`, {});
        setProject((prev) => ({
          ...prev,
          isPublic: true,
          shareToken: res.shareToken,
        }));
        success('Public sharing enabled!');
      } else {
        await api.delete(`/projects/${projectId}/share`);
        setProject((prev) => ({
          ...prev,
          isPublic: false,
          shareToken: null,
        }));
        success('Public sharing disabled. Link revoked.');
      }
    } catch (err) {
      toastError(err.message || 'Failed to update sharing settings');
    } finally {
      setShareLoading(false);
    }
  };

  const shareUrl = project?.shareToken
    ? `${window.location.origin}/share/${project.shareToken}`
    : '';

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    const didCopy = await copyText(shareUrl);
    if (didCopy) {
      setCopied(true);
      clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } else {
      toastError('Could not copy the link. Please select and copy it manually.');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading workspace..." fullPage />;
  }

  if (error || !project) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-16 animate-fade-in-up">
        <div className="rounded-2xl border border-line bg-ink-850/85 p-6 sm:p-8 text-center shadow-card">
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-lg font-bold text-slate-100">
            Unable to open workspace
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            {error || 'Project not found or you are not authorized to view it.'}
          </p>
          <div className="mt-6 flex justify-center">
            <Button variant="primary" size="md" icon={ArrowLeft} onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <Sidebar
        project={project}
        userRole={userRole}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        allowedTabs={userRole === 'viewer' ? ['overview'] : undefined}
        onOpenShareModal={() => setIsShareModalOpen(true)}
      />

      {/* Main Tab Workspace Content */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-6xl">
          {activeTab === 'overview' && (
            <OverviewTab
              project={project}
              userRole={userRole}
              onProjectUpdated={fetchProject}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'notes' && (
            <NotesTab
              projectId={projectId}
              userRole={userRole}
              project={project}
              onProjectUpdated={fetchProject}
            />
          )}

          {activeTab === 'files' && (
            <FilesTab
              projectId={projectId}
              userRole={userRole}
              onProjectUpdated={fetchProject}
            />
          )}

          {activeTab === 'ai' && (
            <AIToolsTab
              project={project}
              userRole={userRole}
              onProjectUpdated={fetchProject}
            />
          )}

          {activeTab === 'members' && (
            <MembersTab
              projectId={projectId}
              userRole={userRole}
              project={project}
              currentUserId={currentUserId}
              onProjectUpdated={fetchProject}
            />
          )}

          {activeTab === 'activity' && <ActivityTab projectId={projectId} />}
        </div>
      </main>

      {/* Share Settings Modal */}
      <Modal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title="Public Sharing"
        description="Publish a read-only view of this project's overview and README through an unguessable link."
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-4 rounded-xl border border-line bg-ink-900/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  project.isPublic
                    ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300'
                    : 'border-line-strong bg-ink-800 text-slate-400'
                }`}
                aria-hidden="true"
              >
                {project.isPublic ? <Globe className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-100">
                  {project.isPublic ? 'Public link is active' : 'Project is private'}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  {project.isPublic
                    ? 'Anyone with the link can read the overview and README.'
                    : 'Only added project members can access this workspace.'}
                </p>
              </div>
            </div>

            <Button
              size="sm"
              variant={project.isPublic ? 'danger' : 'primary'}
              isLoading={shareLoading}
              onClick={() => handleToggleShare(!project.isPublic)}
              className="shrink-0 self-start sm:self-center"
            >
              {project.isPublic ? 'Revoke Link' : 'Enable Link'}
            </Button>
          </div>

          {project.isPublic && project.shareToken && (
            <div className="space-y-2.5">
              <label
                htmlFor="public-share-url"
                className="text-[13px] font-medium text-slate-300"
              >
                Public share URL
              </label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  id="public-share-url"
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.target.select()}
                  className="h-10 min-w-0 flex-1 select-all rounded-xl border border-line-strong/80 bg-ink-950/80 px-3 font-mono text-xs text-indigo-200 focus:border-indigo-400/80 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
                />
                <div className="flex items-center gap-2">
                  <Button
                    size="md"
                    variant="secondary"
                    onClick={handleCopyShareLink}
                    icon={copied ? Check : Copy}
                    className={copied ? 'text-emerald-300' : ''}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-line-strong/80 bg-ink-800 px-3 text-[13px] font-medium text-slate-200 transition-colors hover:border-indigo-400/40 hover:text-white"
                    aria-label="Open public share page in a new tab"
                    title="Open public page"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Private notes, files, member lists, and activity logs are never exposed through
                this link.
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default ProjectWorkspacePage;
