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
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1f2532] mb-6 ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-indigo-400 mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 text-balance">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
        {children}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
};

export default PageHeader;
