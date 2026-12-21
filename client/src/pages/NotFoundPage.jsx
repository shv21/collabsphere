import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage = () => {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-20 text-center animate-fade-in-up">
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-64 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-3xl"
        aria-hidden="true"
      />
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-indigo-300">Error 404</p>
      <h1 className="mt-3 font-display text-6xl sm:text-7xl font-extrabold tracking-[-0.04em] gradient-text">
        404
      </h1>
      <div className="mt-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-line-strong bg-ink-850 text-slate-300 shadow-card">
        <Compass className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-display text-xl font-bold text-slate-100">This page could not be found</h2>
      <p className="mt-2 max-w-sm text-sm text-slate-400 leading-relaxed">
        The requested route, project, or resource doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <Link to="/dashboard">
          <Button variant="primary" icon={ArrowLeft} size="md">
            Back to Dashboard
          </Button>
        </Link>
        <Link to="/projects/new">
          <Button variant="outline" size="md">
            Create a project
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
