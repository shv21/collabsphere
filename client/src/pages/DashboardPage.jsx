import React, { useState, useEffect } from 'react';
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
  Crown,
  Share2,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner, ProjectCardSkeleton } from '../components/common/LoadingSpinner';
import { Alert } from '../components/common/Alert';
import { PageHeader } from '../components/common/PageHeader';
import { api } from '../services/api';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('q') || '';
  const roleFilter = searchParams.get('filter') || 'all';

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'all') next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const fetchProjects = async () => {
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
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.owner?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (roleFilter === 'owner') return p.currentUserRole === 'owner';
    if (roleFilter === 'member') return ['member', 'admin'].includes(p.currentUserRole);
    if (roleFilter === 'public') return p.isPublic;
    return true;
  });

  const stats = [
    { label: 'Total projects', value: projects.length, icon: LayoutGrid, tone: 'text-indigo-300' },
    {
      label: 'Owned by me',
      value: projects.filter((p) => p.currentUserRole === 'owner').length,
      icon: Crown,
      tone: 'text-amber-300',
    },
    {
      label: 'Shared with me',
      value: projects.filter((p) => ['member', 'admin'].includes(p.currentUserRole)).length,
      icon: Share2,
      tone: 'text-emerald-300',
    },
    {
      label: 'Public',
      value: projects.filter((p) => p.isPublic).length,
      icon: Globe,
      tone: 'text-sky-300',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 animate-fade-in-up">
      <PageHeader
        eyebrow="Workspace"
        title="Projects Workspace"
        description="Organize repositories, technical notes, shared files, and AI assistance in one focused place."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            size="sm"
            onClick={() => navigate('/projects/new')}
            className="self-start sm:self-auto shrink-0"
          >
            Create Project
          </Button>
        }
      />

      {error && (
        <Alert variant="danger" className="mb-6">
          {error}
        </Alert>
      )}

      {/* Quick overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[#12161f]/80 border border-[#232936] shadow-card"
          >
            <div className="w-9 h-9 rounded-lg bg-[#181d28] border border-[#2a3242] flex items-center justify-center shrink-0">
              <Icon className={`w-4 h-4 ${tone}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-slate-400 truncate">{label}</p>
              <p className="text-lg font-semibold font-mono text-slate-100 leading-tight">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Controls: search and filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div className="relative w-full sm:w-80">
          <Input
            aria-label="Search projects"
            placeholder="Search projects by name, description, or author..."
            value={searchQuery}
            onChange={(e) => updateParam('q', e.target.value)}
            icon={Search}
            className="pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => updateParam('q', '')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors p-0.5 rounded"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label htmlFor="project-filter" className="text-[12px] text-slate-400 flex items-center gap-1.5 shrink-0 select-none">
            <Filter className="w-3.5 h-3.5" />
            Filter
          </label>
          <div className="relative w-full sm:w-auto">
            <select
              id="project-filter"
              value={roleFilter}
              onChange={(e) => updateParam('filter', e.target.value)}
              className="w-full sm:w-auto appearance-none bg-[#12161f] border border-[#262d3a] hover:border-[#384357] text-[13px] font-medium text-slate-200 rounded-lg pl-3 pr-8 py-2 h-9 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/80 cursor-pointer"
            >
              <option value="all">All Projects</option>
              <option value="owner">Owned by me</option>
              <option value="member">Shared with me</option>
              <option value="public">Public Projects</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {!loading && projects.length > 0 && (
        <p className="text-[11px] text-slate-500 mb-3 font-mono">
          Showing {filteredProjects.length} of {projects.length} projects
        </p>
      )}

      {/* Project list, skeleton loading, or empty states */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ProjectCardSkeleton />
          <ProjectCardSkeleton />
          <ProjectCardSkeleton />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No projects yet"
          description="Create your first developer workspace to start writing technical notes, uploading files, and collaborating."
          actionLabel="Create Project"
          actionIcon={Plus}
          onAction={() => navigate('/projects/new')}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching projects"
          description={`No projects found matching your search. Try a different term or filter.`}
          actionLabel="Clear filters"
          onAction={() => setSearchParams(new URLSearchParams(), { replace: true })}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => (
            <Card
              key={project._id}
              hoverable
              onClick={() => navigate(`/projects/${project._id}`)}
              className="group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors truncate flex-1 leading-snug">
                    {project.name}
                  </h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge
                      variant={
                        project.currentUserRole === 'owner'
                          ? 'primary'
                          : project.currentUserRole === 'admin'
                          ? 'warning'
                          : project.currentUserRole === 'viewer'
                          ? 'outline'
                          : 'default'
                      }
                      size="xs"
                    >
                      {project.currentUserRole || 'member'}
                    </Badge>
                  </div>
                </div>

                <p className="text-[12px] text-slate-400 line-clamp-2 mb-4 leading-relaxed h-9">
                  {project.description || 'No project description provided.'}
                </p>
              </div>

              <div className="pt-3 border-t border-[#1e2432] flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5" title="Members">
                    <Users className="w-3.5 h-3.5" />
                    <span>{project.membersCount || project.members?.length || 1}</span>
                  </span>
                  <span className="flex items-center gap-1.5" title={project.isPublic ? 'Public Project' : 'Private Project'}>
                    {project.isPublic ? (
                      <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    <span>{project.isPublic ? 'Public' : 'Private'}</span>
                  </span>
                  {project.owner?.name && project.currentUserRole !== 'owner' && (
                    <span
                      className="text-[11px] text-slate-400 truncate max-w-[120px]"
                      title={`Created by ${project.owner.name}`}
                    >
                      by {project.owner.name}
                    </span>
                  )}
                </div>

                <span className="font-mono text-slate-400 text-[11px]">
                  {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : ''}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
