import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FolderGit2,
  Plus,
  Search,
  Users,
  Lock,
  Globe,
  Filter,
  ChevronDown,
  X,
  LayoutGrid,
  List,
  Crown,
  Share2,
  FileText,
  Files,
  ArrowUpRight,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ProjectCardSkeleton } from '../components/common/LoadingSpinner';
import { Alert } from '../components/common/Alert';
import { PageHeader } from '../components/common/PageHeader';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatRelativeTime, getAccentGradient, getInitials } from '../utils/format';

const ROLE_VARIANT = {
  owner: 'primary',
  admin: 'warning',
  member: 'default',
  viewer: 'outline',
};

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('q') || '';
  const roleFilter = searchParams.get('filter') || 'all';

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('grid');

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'all') next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/projects');
      setProjects(res.projects || []);
    } catch (err) {
      setError(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const filteredProjects = projects.filter((p) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      p.name?.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query) ||
      p.owner?.name?.toLowerCase().includes(query);

    if (!matchesSearch) return false;

    if (roleFilter === 'owner') return p.currentUserRole === 'owner';
    if (roleFilter === 'member') return ['member', 'admin'].includes(p.currentUserRole);
    if (roleFilter === 'public') return p.isPublic;
    return true;
  });

  const stats = [
    {
      label: 'Total projects',
      value: projects.length,
      icon: Layers,
      iconClass: 'bg-indigo-500/12 text-indigo-300 ring-indigo-400/20',
      glow: 'from-indigo-500/10',
    },
    {
      label: 'Owned by me',
      value: projects.filter((p) => p.currentUserRole === 'owner').length,
      icon: Crown,
      iconClass: 'bg-amber-500/12 text-amber-300 ring-amber-400/20',
      glow: 'from-amber-500/10',
    },
    {
      label: 'Shared with me',
      value: projects.filter((p) => ['member', 'admin'].includes(p.currentUserRole)).length,
      icon: Share2,
      iconClass: 'bg-emerald-500/12 text-emerald-300 ring-emerald-400/20',
      glow: 'from-emerald-500/10',
    },
    {
      label: 'Public projects',
      value: projects.filter((p) => p.isPublic).length,
      icon: Globe,
      iconClass: 'bg-sky-500/12 text-sky-300 ring-sky-400/20',
      glow: 'from-sky-500/10',
    },
  ];

  const firstName = user?.name?.split(' ')[0];
  const hasActiveFilters = Boolean(searchQuery || roleFilter !== 'all');

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-8 sm:py-10 animate-fade-in-up">
      <PageHeader
        eyebrow="Workspace"
        title={firstName ? `Welcome back, ${firstName}` : 'Projects workspace'}
        description="Organize repositories, technical notes, shared files, and AI assistance in one focused place."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            size="md"
            onClick={() => navigate('/projects/new')}
            className="shrink-0"
          >
            Create Project
          </Button>
        }
      />

      {error && (
        <Alert variant="danger" className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <Button size="sm" variant="outline" icon={RefreshCw} onClick={fetchProjects}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Overview stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, iconClass, glow }) => (
          <div
            key={label}
            className="group relative overflow-hidden rounded-2xl border border-line bg-ink-850/80 p-4 sm:p-5 shadow-card transition-all duration-200 hover:border-line-strong hover:bg-ink-800/80"
          >
            <div
              className={`pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${glow} to-transparent blur-2xl opacity-70 transition-opacity group-hover:opacity-100`}
              aria-hidden="true"
            />
            <div className="relative flex items-center gap-3.5">
              <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${iconClass}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-400">{label}</p>
                <p className="mt-0.5 font-display text-2xl font-extrabold leading-none tracking-tight text-slate-50 tabular-nums">
                  {loading ? <span className="inline-block h-6 w-8 rounded-md bg-ink-750 shimmer align-middle" /> : value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-line bg-ink-850/70 p-3 backdrop-blur-sm sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-md sm:flex-1">
          <Input
            aria-label="Search projects"
            placeholder="Search projects, descriptions, or authors..."
            value={searchQuery}
            onChange={(e) => updateParam('q', e.target.value)}
            icon={Search}
            className="pr-9 bg-ink-900/70"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => updateParam('q', '')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-start sm:ml-auto">
          <div className="relative flex-1 sm:flex-none">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <select
              id="project-filter"
              aria-label="Filter projects"
              value={roleFilter}
              onChange={(e) => updateParam('filter', e.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-line-strong/80 bg-ink-900/70 pl-8 pr-8 text-[13px] font-medium text-slate-200 transition-colors hover:border-slate-500/60 focus:outline-none focus:border-indigo-400/80 focus:ring-4 focus:ring-indigo-500/15 sm:w-44"
            >
              <option value="all">All projects</option>
              <option value="owner">Owned by me</option>
              <option value="member">Shared with me</option>
              <option value="public">Public projects</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          </div>

          <div className="flex items-center rounded-xl border border-line-strong/80 bg-ink-900/70 p-0.5" role="group" aria-label="Project view">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-pressed={view === 'grid'}
              aria-label="Grid view"
              title="Grid view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                view === 'grid' ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-pressed={view === 'list'}
              aria-label="List view"
              title="List view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                view === 'list' ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {!loading && projects.length > 0 && (
        <div className="mb-4 flex items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            Showing <span className="font-semibold text-slate-300">{filteredProjects.length}</span> of{' '}
            <span className="font-semibold text-slate-300">{projects.length}</span> projects
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}
              className="inline-flex items-center gap-1 font-medium text-indigo-300 transition-colors hover:text-indigo-200"
            >
              <X className="h-3 w-3" />
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Project list, skeleton loading, or empty states */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="Create your first project"
          description="Start a focused developer workspace to write technical notes, upload code files, collaborate with your team, and generate docs with Gemini AI."
          actionLabel="Create Project"
          actionIcon={Plus}
          onAction={() => navigate('/projects/new')}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching projects"
          description="No projects match your search or filter. Try a different term or clear the filters to see everything."
          actionLabel="Clear filters"
          actionIcon={X}
          onAction={() => setSearchParams(new URLSearchParams(), { replace: true })}
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <article
              key={project._id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/projects/${project._id}`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  navigate(`/projects/${project._id}`);
                }
              }}
              className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-ink-850/85 p-5 text-left shadow-card transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-indigo-400/35 hover:bg-ink-800/90 hover:shadow-cardHover focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
            >
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />

              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAccentGradient(project._id || project.name)} font-display text-[13px] font-bold text-white shadow-glow ring-1 ring-inset ring-white/20`}
                    aria-hidden="true"
                  >
                    {getInitials(project.name)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-[15px] font-bold leading-snug text-slate-50 transition-colors group-hover:text-indigo-200">
                      {project.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {project.currentUserRole === 'owner'
                        ? 'Owned by you'
                        : project.owner?.name
                        ? `By ${project.owner.name}`
                        : 'Shared workspace'}
                    </p>
                  </div>
                </div>
                <Badge variant={ROLE_VARIANT[project.currentUserRole] || 'default'} size="xs" className="capitalize shrink-0">
                  {project.currentUserRole || 'member'}
                </Badge>
              </div>

              <p className="mt-4 line-clamp-2 min-h-[2.6rem] text-[13px] leading-relaxed text-slate-400">
                {project.description || 'No project description yet. Open the workspace to add one.'}
              </p>

              <div className="mt-5 flex items-center gap-3 text-[11px] font-medium text-slate-400">
                <span className="inline-flex items-center gap-1.5" title="Notes">
                  <FileText className="h-3.5 w-3.5 text-slate-500" />
                  {project.notesCount ?? 0}
                </span>
                <span className="inline-flex items-center gap-1.5" title="Files">
                  <Files className="h-3.5 w-3.5 text-slate-500" />
                  {project.filesCount ?? 0}
                </span>
                <span className="inline-flex items-center gap-1.5" title="Members">
                  <Users className="h-3.5 w-3.5 text-slate-500" />
                  {project.membersCount || project.members?.length || 1}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/70 pt-3.5">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                    project.isPublic ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                  title={project.isPublic ? 'Public project' : 'Private project'}
                >
                  {project.isPublic ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {project.isPublic ? 'Public' : 'Private'}
                </span>

                <span className="flex items-center gap-2 text-[11px] text-slate-500">
                  <span title={project.updatedAt ? new Date(project.updatedAt).toLocaleString() : ''}>
                    {project.updatedAt ? formatRelativeTime(project.updatedAt) : ''}
                  </span>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-ink-750/70 text-slate-400 transition-all group-hover:bg-indigo-500/20 group-hover:text-indigo-200">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredProjects.map((project) => (
            <article
              key={project._id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/projects/${project._id}`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  navigate(`/projects/${project._id}`);
                }
              }}
              className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-line bg-ink-850/85 p-4 transition-all duration-200 hover:border-indigo-400/35 hover:bg-ink-800/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAccentGradient(project._id || project.name)} font-display text-xs font-bold text-white ring-1 ring-inset ring-white/20`}
                aria-hidden="true"
              >
                {getInitials(project.name)}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-display text-sm font-bold text-slate-50 group-hover:text-indigo-200">
                    {project.name}
                  </h3>
                  <Badge variant={ROLE_VARIANT[project.currentUserRole] || 'default'} size="xs" className="capitalize">
                    {project.currentUserRole || 'member'}
                  </Badge>
                  <Badge variant={project.isPublic ? 'success' : 'default'} size="xs">
                    {project.isPublic ? 'Public' : 'Private'}
                  </Badge>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                  {project.description || 'No project description yet.'}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-4 text-[11px] font-medium text-slate-400">
                <span className="inline-flex items-center gap-1.5" title="Notes">
                  <FileText className="h-3.5 w-3.5 text-slate-500" />
                  {project.notesCount ?? 0}
                </span>
                <span className="inline-flex items-center gap-1.5" title="Files">
                  <Files className="h-3.5 w-3.5 text-slate-500" />
                  {project.filesCount ?? 0}
                </span>
                <span className="inline-flex items-center gap-1.5" title="Members">
                  <Users className="h-3.5 w-3.5 text-slate-500" />
                  {project.membersCount || project.members?.length || 1}
                </span>
                <span className="hidden w-24 text-right text-slate-500 sm:inline" title={project.updatedAt ? new Date(project.updatedAt).toLocaleString() : ''}>
                  {project.updatedAt ? formatRelativeTime(project.updatedAt) : ''}
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-500 transition-colors group-hover:text-indigo-300" />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
