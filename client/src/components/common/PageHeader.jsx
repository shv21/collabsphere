import React from 'react';

// Consistent page/section heading used across workspace screens.
export const PageHeader = ({
  eyebrow,
  title,
  description,
  actions,
  children,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line/80 mb-7 ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-indigo-300 mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.9)]" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-[-0.02em] text-slate-50 text-balance leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] sm:text-sm text-slate-400 mt-2 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
        {children}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>}
    </div>
  );
};

export default PageHeader;
