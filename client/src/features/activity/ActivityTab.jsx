import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  FileText,
  Files,
  UserPlus,
  UserMinus,
  Sparkles,
  FolderGit2,
  Globe,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { api } from '../../services/api';
import {
  formatRelativeTime,
  formatDateTime,
  getAccentGradient,
  getInitials,
} from '../../utils/format';

const EVENT_STYLES = {
  project_created: {
    icon: FolderGit2,
    tone: 'border-indigo-400/25 bg-indigo-500/10 text-indigo-300',
  },
  note_created: {
    icon: FileText,
    tone: 'border-sky-400/25 bg-sky-500/10 text-sky-300',
  },
  note_updated: {
    icon: FileText,
    tone: 'border-sky-400/25 bg-sky-500/10 text-sky-300',
  },
  note_deleted: {
    icon: FileText,
    tone: 'border-rose-400/25 bg-rose-500/10 text-rose-300',
  },
  file_uploaded: {
    icon: Files,
    tone: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
  },
  file_deleted: {
    icon: Files,
    tone: 'border-rose-400/25 bg-rose-500/10 text-rose-300',
  },
  member_added: {
    icon: UserPlus,
    tone: 'border-amber-400/25 bg-amber-500/10 text-amber-300',
  },
  member_removed: {
    icon: UserMinus,
    tone: 'border-rose-400/25 bg-rose-500/10 text-rose-300',
  },
  readme_saved: {
    icon: Sparkles,
    tone: 'border-violet-400/25 bg-violet-500/10 text-violet-300',
  },
  visibility_changed: {
    icon: Globe,
    tone: 'border-cyan-400/25 bg-cyan-500/10 text-cyan-300',
  },
};

const getEventStyle = (type) =>
  EVENT_STYLES[type] || {
    icon: Activity,
    tone: 'border-line-strong bg-ink-800 text-slate-400',
  };

export const ActivityTab = ({ projectId }) => {
  const [activities, setActivities] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchActivityData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [activityRes, analyticsRes] = await Promise.all([
        api.get(`/projects/${projectId}/activity`),
        api.get(`/projects/${projectId}/analytics`),
      ]);
      setActivities(activityRes.activities || []);
      setAnalytics(analyticsRes.analytics || null);
    } catch (err) {
      setError(err.message || 'Failed to load project activity data');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) fetchActivityData();
  }, [projectId, fetchActivityData]);

  const contributions = analytics?.memberContributions || [];
  const maxActions = Math.max(1, ...contributions.map((c) => c.totalActions || 0));
  const totalActions = analytics?.totalEvents ?? activities.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Audit trail"
        title="Activity & Contributions"
        description="A chronological record of project events and real member contributions."
        actions={
          <Button
            size="sm"
            variant="secondary"
            icon={RefreshCw}
            onClick={fetchActivityData}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      {error && (
        <Alert variant="danger" title="Could not load activity">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <Button size="sm" variant="outline" icon={RefreshCw} onClick={fetchActivityData}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {loading ? (
        <LoadingSpinner text="Fetching audit timeline..." />
      ) : (
        <>
          {/* Summary stats */}
          {analytics && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="surface-panel flex items-center gap-3.5 p-4 sm:p-5">
                <span
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300"
                  aria-hidden="true"
                >
                  <TrendingUp className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    Total events
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold leading-none text-slate-50 tabular-nums">
                    {totalActions}
                  </p>
                </div>
              </div>
              <div className="surface-panel flex items-center gap-3.5 p-4 sm:p-5">
                <span
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                  aria-hidden="true"
                >
                  <Users className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    Contributors
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold leading-none text-slate-50 tabular-nums">
                    {contributions.length}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Contribution Summary Cards */}
          {contributions.length > 0 && (
            <section className="surface-panel overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-white/[0.015] px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">Member contributions</h2>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Aggregated from real project actions
                  </p>
                </div>
                <Badge variant="default" size="xs" className="font-mono tabular-nums">
                  {contributions.length} members
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
                {contributions.map((contrib) => {
                  const pct = Math.round(((contrib.totalActions || 0) / maxActions) * 100);
                  return (
                    <div
                      key={contrib.userId || contrib.userName}
                      className="rounded-xl border border-line bg-ink-900/60 p-4"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${getAccentGradient(
                            contrib.userId || contrib.userName
                          )} font-display text-[11px] font-bold text-white ring-1 ring-inset ring-white/20`}
                          aria-hidden="true"
                        >
                          {getInitials(contrib.userName || 'Member')}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-slate-100">
                            {contrib.userName || 'Member'}
                          </p>
                          <p className="text-[10px] capitalize text-slate-500">
                            {contrib.role === 'former_member'
                              ? 'Former member'
                              : contrib.role || 'Member'}
                          </p>
                        </div>
                        <span className="font-display text-lg font-bold text-slate-100 tabular-nums">
                          {contrib.totalActions}
                        </span>
                      </div>

                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-750">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                          style={{ width: `${Math.max(6, pct)}%` }}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                        <div className="rounded-lg border border-line/70 bg-ink-950/40 px-2.5 py-2">
                          <p className="text-slate-500">Notes</p>
                          <p className="mt-0.5 font-mono font-semibold text-indigo-300 tabular-nums">
                            {contrib.notesCount || 0}
                          </p>
                        </div>
                        <div className="rounded-lg border border-line/70 bg-ink-950/40 px-2.5 py-2">
                          <p className="text-slate-500">Files</p>
                          <p className="mt-0.5 font-mono font-semibold text-emerald-300 tabular-nums">
                            {contrib.filesCount || 0}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Activity Timeline */}
          <section className="surface-panel overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-white/[0.015] px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-100">Activity timeline</h2>
              <Badge variant="default" size="xs" className="font-mono tabular-nums">
                {activities.length} events
              </Badge>
            </div>

            {activities.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No activity yet"
                description="Project events like note edits, file uploads, and member changes will appear here."
                className="rounded-none border-0 bg-transparent"
              />
            ) : (
              <ol className="relative space-y-4 p-5 pl-8 sm:pl-9">
                <span
                  className="pointer-events-none absolute bottom-5 left-[1.6rem] top-6 w-px bg-gradient-to-b from-indigo-400/40 via-line-strong to-transparent sm:left-[1.85rem]"
                  aria-hidden="true"
                />
                {activities.map((act) => {
                  const { icon: Icon, tone } = getEventStyle(act.type);
                  return (
                    <li key={act._id} className="relative flex items-start gap-3">
                      <span
                        className={`absolute -left-8 top-0.5 inline-flex h-6 w-6 items-center justify-center rounded-lg border shadow-subtle sm:-left-9 ${tone}`}
                        aria-hidden="true"
                      >
                        <Icon className="h-3 w-3" />
                      </span>

                      <div className="min-w-0 flex-1 rounded-xl border border-line/80 bg-ink-900/50 px-3.5 py-3 transition-colors hover:border-line-strong hover:bg-ink-900/80">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                          <p className="text-[13px] leading-relaxed text-slate-400">
                            <span className="font-semibold text-slate-100">
                              {act.actor?.name || 'A team member'}
                            </span>{' '}
                            {act.message}
                          </p>
                          <time
                            dateTime={act.createdAt}
                            title={formatDateTime(act.createdAt)}
                            className="shrink-0 font-mono text-[10px] text-slate-500"
                          >
                            {formatRelativeTime(act.createdAt)}
                          </time>
                        </div>

                        {act.metadata?.targetTitle && (
                          <p className="mt-1.5 inline-flex max-w-full items-center gap-1.5 truncate rounded-md border border-indigo-400/15 bg-indigo-500/[0.07] px-2 py-0.5 font-mono text-[11px] text-indigo-200">
                            {act.metadata.targetTitle}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default ActivityTab;
