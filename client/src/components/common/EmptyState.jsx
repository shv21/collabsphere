import React from 'react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionIcon,
  className = '',
}) => {
  return (
    <div
      className={`animate-fade-in-up relative flex flex-col items-center justify-center text-center px-6 py-12 sm:py-16 rounded-2xl border border-dashed border-line-strong/70 bg-ink-850/40 overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
        aria-hidden="true"
      />
      {Icon && (
        <div className="relative mb-4">
          <div className="absolute inset-0 rounded-2xl bg-indigo-500/25 blur-lg" aria-hidden="true" />
          <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-b from-ink-750 to-ink-850 border border-line-strong flex items-center justify-center text-indigo-300 shadow-inner-top">
            <Icon className="w-6 h-6" />
          </div>
        </div>
      )}
      <h3 className="font-display text-base font-bold text-slate-100 tracking-tight">{title}</h3>
      {description && (
        <p className="text-[13px] text-slate-400 mt-2 max-w-md leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button size="sm" onClick={onAction} icon={actionIcon} variant="primary">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;
