import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success'
  size = 'md', // 'sm' | 'md' | 'lg'
  isLoading = false,
  disabled = false,
  className = '',
  icon: Icon,
  iconRight: IconRight,
  type = 'button',
  onClick,
  ...props
}) => {
  const baseStyles =
    'relative inline-flex items-center justify-center font-medium whitespace-nowrap transition-all duration-150 ease-out rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:saturate-50 select-none';

  const sizeStyles = {
    sm: 'text-xs px-3 gap-1.5 h-8',
    md: 'text-[13px] px-4 gap-2 h-9',
    lg: 'text-sm px-5 gap-2 h-11',
  };

  const iconSize = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-4 h-4',
  };

  const variantStyles = {
    primary:
      'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white border border-indigo-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-10px_rgba(99,102,241,0.85)] hover:from-indigo-400 hover:to-indigo-500 hover:border-indigo-300/50',
    secondary:
      'bg-ink-800 hover:bg-ink-750 text-slate-100 border border-line-strong/80 hover:border-indigo-400/40 shadow-subtle',
    outline:
      'bg-transparent hover:bg-white/[0.04] text-slate-300 hover:text-white border border-line-strong hover:border-slate-500/70',
    ghost:
      'bg-transparent hover:bg-white/[0.05] text-slate-400 hover:text-slate-100',
    danger:
      'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:border-rose-400/50 shadow-subtle',
    success:
      'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:border-emerald-400/50 shadow-subtle',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className={`${iconSize[size]} animate-spin text-current shrink-0`} />
      ) : Icon ? (
        <Icon className={`${iconSize[size]} text-current shrink-0`} />
      ) : null}
      {children !== undefined && children !== null && children !== false && <span>{children}</span>}
      {!isLoading && IconRight ? (
        <IconRight className={`${iconSize[size]} text-current shrink-0 opacity-80`} />
      ) : null}
    </button>
  );
};

export default Button;
