import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  ArrowLeft,
  Copy,
  Check,
  Globe,
  ShieldCheck,
  BookOpen,
  LogIn,
  Calendar,
} from 'lucide-react';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Logo } from '../components/common/Logo';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { copyText } from '../utils/clipboard';
import { formatDate, getAccentGradient, getInitials } from '../utils/format';

export const PublicSharePage = () => {
  const { shareToken } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const { error: toastError } = useToast();
  const copiedTimerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const fetchPublicProject = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get(`/public/share/${shareToken}`);
        if (!cancelled) setProject(res.project);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || 'This project is private or the share link has expired/been revoked.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (shareToken) {
      fetchPublicProject();
    } else {
      setLoading(false);
      setError('Missing share token.');
    }

    return () => {
      cancelled = true;
    };
  }, [shareToken]);

  useEffect(() => () => clearTimeout(copiedTimerRef.current), []);

  const handleCopyLink = async () => {
    const didCopy = await copyText(window.location.href);
    if (didCopy) {
      setCopied(true);
      clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } else {
      toastError('Could not copy the link. Please select and copy it manually.');
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink-950 text-slate-200">
      {/* Ambient backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute inset-0 bg-grid-pattern opacity-60" />
      </div>

      {/* Minimal top bar */}
      <header className="border-b border-line/60 bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo to="/login" />
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong/70 bg-ink-850/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-indigo-400/40 hover:text-white"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {loading ? (
          <LoadingSpinner text="Loading shared project documentation..." fullPage />
        ) : error || !project ? (
          <div className="mx-auto max-w-md animate-fade-in-up text-center">
            <div className="surface-panel p-8">
              <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
                <Globe className="h-6 w-6" />
              </div>
              <h1 className="font-display text-xl font-bold text-slate-50">
                This link is no longer available
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {error ||
                  'This project cannot be viewed publicly. The owner may have disabled public sharing or the link has changed.'}
              </p>
              <div className="mt-6 flex justify-center">
                <Link to="/login">
                  <Button variant="primary" size="md" icon={ArrowLeft}>
                    Go to CollabSphere
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in-up">
            {/* Public Header */}
            <section className="surface-panel relative overflow-hidden">
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-indigo-500/[0.1] to-transparent"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-violet-500/10 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative p-5 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <span
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${getAccentGradient(
                        project.name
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
                        <Badge variant="success" size="xs" dot>
                          Public View
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-400">
                        Shared project overview &amp; technical documentation
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <ShieldCheck className="h-3 w-3 text-emerald-400/80" aria-hidden="true" />
                          Read-only documentation
                        </span>
                        {project.updatedAt && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            Updated {formatDate(project.updatedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    icon={copied ? Check : Copy}
                    onClick={handleCopyLink}
                    className={`shrink-0 self-start ${copied ? 'text-emerald-300' : ''}`}
                  >
                    {copied ? 'Link Copied' : 'Copy Share Link'}
                  </Button>
                </div>

                {project.description && (
                  <div className="mt-6 rounded-xl border border-line/80 bg-ink-900/50 p-4">
                    <p className="text-[13px] leading-relaxed text-slate-300">
                      {project.description}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Shared README Documentation */}
            <section className="surface-panel overflow-hidden">
              <div className="flex items-center gap-2.5 border-b border-line/80 bg-white/[0.015] px-5 py-4">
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

              {project.readme ? (
                <div className="p-5 sm:p-8">
                  <MarkdownRenderer content={project.readme} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                  <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-line-strong bg-ink-800 text-slate-400">
                    <FileText className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-slate-200">No README published yet</p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
                    The project owner has not published documentation for this project yet.
                  </p>
                </div>
              )}
            </section>

            <Alert variant="info" className="max-w-2xl">
              <span className="text-xs">
                This is a read-only public view. Private notes, files, members, and activity logs
                are never included.
              </span>
            </Alert>
          </div>
        )}
      </main>

      <footer className="border-t border-line/60 py-5 text-center text-[11px] text-slate-600">
        Shared securely with{' '}
        <span className="font-semibold text-slate-400">CollabSphere</span>
      </footer>
    </div>
  );
};

export default PublicSharePage;
