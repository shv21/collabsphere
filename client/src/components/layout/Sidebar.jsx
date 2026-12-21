import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Files,
  Sparkles,
  Users,
  Activity,
  ArrowLeft,
  Share2,
  Lock,
  Globe,
  FolderGit2,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { formatDate } from '../../utils/format';

const ROLE_BADGE = {
  owner: 'primary',
  admin: 'warning',
  member: 'default',
  viewer: 'outline',
};

const ROLE_DESCRIPTION = {
  owner: 'Full control over project settings, sharing, and members.',
  admin: 'Can edit project details and manage members.',
  member: 'Can create notes, upload files, and use AI tools.',
  viewer: 'Read-only access to the public project overview.',
};

export const Sidebar = ({
  project,
  userRole,
  activeTab,
  onTabChange,
  onOpenShareModal,
  allowedTabs,
}) => {
  const allNavItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'notes', label: 'Notes', icon: FileText, count: project?.notesCount },
    { id: 'files', label: 'Files & Code', icon: Files, count: project?.filesCount },
    { id: 'ai', label: 'AI Assistant', icon: Sparkles, badge: 'Gemini' },
    { id: 'members', label: 'Members', icon: Users, count: project?.members?.length },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  const navItems = allowedTabs
    ? allNavItems.filter((item) => allowedTabs.includes(item.id))
    : allNavItems;

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line/70 bg-ink-900/60 backdrop-blur-sm md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-72 md:self-start md:border-b-0 md:border-r">
      {/* Project meta */}
      <div className="p-4 md:p-5 md:pb-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-slate-100 mb-3.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All projects
        </Link>

        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/25 to-violet-500/10 text-indigo-200 shadow-inner-top">
            <FolderGit2 className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold tracking-tight text-slate-50" title={project?.name}>
              {project?.name || 'Project'}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {userRole && (
                <Badge variant={ROLE_BADGE[userRole] || 'default'} size="xs" className="capitalize">
                  {userRole}
                </Badge>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                {project?.isPublic ? (
                  <>
                    <Globe className="h-3 w-3 text-emerald-400" />
                    Public
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3 text-slate-500" />
                    Private
                  </>
                )}
              </span>
            </div>
          </div>

          {userRole === 'owner' && (
            <button
              type="button"
              onClick={onOpenShareModal}
              title="Share settings"
              aria-label="Open share settings"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line-strong/70 bg-ink-850/70 text-slate-400 transition-all hover:border-indigo-400/40 hover:text-indigo-200 active:scale-95"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation — vertical on desktop, scrollable pills on mobile */}
      <nav
        className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:gap-1 md:overflow-y-auto md:px-3 md:py-2"
        aria-label="Project sections"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150 active:scale-[0.99] md:w-full ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-500/20 to-violet-500/10 text-indigo-100 ring-1 ring-inset ring-indigo-400/25 shadow-subtle'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 ring-1 ring-inset ring-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Icon className={`h-4 w-4 transition-colors ${isActive ? 'text-indigo-300' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span>{item.label}</span>
              </span>

              {item.badge && (
                <span className="hidden rounded-md border border-indigo-400/25 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-mono font-medium text-indigo-300 md:inline-flex">
                  {item.badge}
                </span>
              )}
              {typeof item.count === 'number' && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono tabular-nums ${
                    isActive
                      ? 'bg-indigo-500/15 text-indigo-200'
                      : 'bg-ink-750/80 text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer info (desktop) */}
      <div className="hidden border-t border-line/70 p-4 md:block">
        {userRole === 'owner' ? (
          <button
            type="button"
            onClick={onOpenShareModal}
            className="group w-full rounded-xl border border-line-strong/70 bg-ink-850/70 p-3 text-left transition-all hover:border-indigo-400/35 hover:bg-ink-800"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                {project?.isPublic ? (
                  <Globe className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                )}
                {project?.isPublic ? 'Public link active' : 'Private workspace'}
              </span>
              <Share2 className="h-3.5 w-3.5 text-slate-500 transition-colors group-hover:text-indigo-300" />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              {project?.isPublic
                ? 'Anyone with the link can read the overview and README.'
                : 'Invite members or publish a read-only share link.'}
            </p>
          </button>
        ) : (
          <div className="rounded-xl border border-line/80 bg-ink-850/50 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" />
              <span className="capitalize">{userRole || 'member'} access</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              {ROLE_DESCRIPTION[userRole] || ROLE_DESCRIPTION.member}
            </p>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span>Created</span>
          <span className="font-mono text-slate-400">{formatDate(project?.createdAt)}</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
