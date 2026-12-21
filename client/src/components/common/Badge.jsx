import React from 'react';

export const Badge = ({
  children,
  variant = 'default', // 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'outline'
  size = 'sm',
  dot = false,
  className = '',
}) => {
  const baseStyles =
    'inline-flex items-center gap-1.5 font-medium rounded-full border whitespace-nowrap select-none transition-colors';

  const sizeStyles = {
    xs: 'text-[10px] px-2 py-0.5 leading-none tracking-wide',
    sm: 'text-[11px] px-2.5 py-0.5 leading-tight tracking-wide',
    md: 'text-xs px-3 py-1 tracking-wide',
  };

  const variantStyles = {
    default: 'bg-ink-750/80 text-slate-300 border-line-strong/80',
    primary: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30',
    success: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30',
    warning: 'bg-amber-500/12 text-amber-300 border-amber-400/30',
    danger: 'bg-rose-500/12 text-rose-300 border-rose-400/30',
    info: 'bg-sky-500/12 text-sky-300 border-sky-400/30',
    outline: 'bg-transparent text-slate-400 border-line-strong',
  };

  const dotStyles = {
    default: 'bg-slate-400',
    primary: 'bg-indigo-300',
    success: 'bg-emerald-400',
    warning: 'bg-amber-400',
    danger: 'bg-rose-400',
    info: 'bg-sky-400',
    outline: 'bg-slate-500',
  };

  return (
    <span className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant] || variantStyles.default} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[variant] || dotStyles.default}`} aria-hidden="true" />}
      {children}
    </span>
  );
};

export default Badge;
