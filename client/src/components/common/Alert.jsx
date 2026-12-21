import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

export const Alert = ({
  variant = 'info', // 'info' | 'success' | 'warning' | 'danger'
  title,
  children,
  className = '',
}) => {
  const variantStyles = {
    info: 'bg-indigo-500/[0.07] border-indigo-400/25 text-indigo-100',
    success: 'bg-emerald-500/[0.07] border-emerald-400/25 text-emerald-100',
    warning: 'bg-amber-500/[0.07] border-amber-400/25 text-amber-100',
    danger: 'bg-rose-500/[0.07] border-rose-400/25 text-rose-100',
  };

  const iconStyles = {
    info: 'bg-indigo-500/15 text-indigo-300',
    success: 'bg-emerald-500/15 text-emerald-300',
    warning: 'bg-amber-500/15 text-amber-300',
    danger: 'bg-rose-500/15 text-rose-300',
  };

  const icons = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    danger: AlertCircle,
  };

  const Icon = icons[variant] || Info;

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={`flex items-start gap-3 p-3.5 rounded-xl border text-[13px] leading-relaxed backdrop-blur-sm ${variantStyles[variant]} ${className}`}
    >
      <span className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${iconStyles[variant]}`}>
        <Icon className="w-3.5 h-3.5" />
      </span>
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Alert;
