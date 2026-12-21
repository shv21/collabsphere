import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ text = 'Loading...', size = 'md', fullPage = false }) => {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-slate-400 animate-fade-in" role="status" aria-live="polite">
      <span className="relative inline-flex items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-indigo-500/25 blur-md" aria-hidden="true" />
        <Loader2 className={`${sizeMap[size]} animate-spin text-indigo-300 relative`} />
      </span>
      {text && <p className="text-xs font-medium tracking-wide text-slate-400">{text}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[55vh] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};

// Shimmering skeleton card for dashboard loading without layout shifts
export const ProjectCardSkeleton = () => {
  return (
    <div className="bg-ink-850/90 border border-line rounded-2xl p-5 flex flex-col gap-4 min-h-[210px]" aria-hidden="true">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-ink-750 shimmer shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-3.5 w-2/3 rounded-md bg-ink-750 shimmer" />
          <div className="h-2.5 w-1/3 rounded-md bg-ink-750/70 shimmer" />
        </div>
        <div className="h-5 w-14 rounded-full bg-ink-750 shimmer" />
      </div>
      <div className="space-y-2">
        <div className="h-2.5 w-full rounded-md bg-ink-750/70 shimmer" />
        <div className="h-2.5 w-4/5 rounded-md bg-ink-750/70 shimmer" />
        <div className="h-2.5 w-2/5 rounded-md bg-ink-750/50 shimmer" />
      </div>
      <div className="mt-auto pt-4 border-t border-line/70 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-3 w-10 rounded-md bg-ink-750 shimmer" />
          <div className="h-3 w-10 rounded-md bg-ink-750 shimmer" />
          <div className="h-3 w-10 rounded-md bg-ink-750 shimmer" />
        </div>
        <div className="h-3 w-16 rounded-md bg-ink-750 shimmer" />
      </div>
    </div>
  );
};

export default LoadingSpinner;
