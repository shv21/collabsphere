import React, { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const fieldBase =
  'w-full bg-ink-900/80 border rounded-xl px-3.5 text-[13px] sm:text-sm text-slate-100 placeholder-slate-500 transition-all duration-150 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-400/80 disabled:opacity-50 disabled:bg-ink-900';

export const Input = forwardRef(({
  label,
  error,
  helperText,
  id,
  type = 'text',
  className = '',
  containerClassName = '',
  icon: Icon,
  required = false,
  ...props
}, ref) => {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-slate-300 flex items-center gap-1 select-none">
          {label}
          {required && <span className="text-rose-400" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative flex items-center w-full">
        {Icon && (
          <div className="absolute left-3.5 text-slate-500 pointer-events-none flex items-center shrink-0">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          required={required}
          aria-required={required || undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`${fieldBase} h-10 py-2 ${Icon ? 'pl-10' : ''} ${isPassword ? 'pr-11' : ''} ${
            error
              ? 'border-rose-500/70 focus:ring-rose-500/15 focus:border-rose-400'
              : 'border-line-strong/80 hover:border-slate-500/60'
          } ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {error ? (
        <p id={errorId} className="text-[12px] text-rose-400 mt-0.5 leading-snug flex items-center gap-1">
          <span className="inline-block w-1 h-1 rounded-full bg-rose-400" aria-hidden="true" />
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-[12px] text-slate-500 mt-0.5 leading-snug">{helperText}</p>
      ) : null}
    </div>
  );
});

Input.displayName = 'Input';

export const Textarea = forwardRef(({
  label,
  error,
  helperText,
  id,
  rows = 4,
  className = '',
  containerClassName = '',
  required = false,
  ...props
}, ref) => {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-slate-300 flex items-center gap-1 select-none">
          {label}
          {required && <span className="text-rose-400" aria-hidden="true">*</span>}
        </label>
      )}

      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`${fieldBase} p-3.5 leading-relaxed resize-y ${
          error
            ? 'border-rose-500/70 focus:ring-rose-500/15 focus:border-rose-400'
            : 'border-line-strong/80 hover:border-slate-500/60'
        } ${className}`}
        {...props}
      />

      {error ? (
        <p id={errorId} className="text-[12px] text-rose-400 mt-0.5 leading-snug">{error}</p>
      ) : helperText ? (
        <p id={helperId} className="text-[12px] text-slate-500 mt-0.5 leading-snug">{helperText}</p>
      ) : null}
    </div>
  );
});

Textarea.displayName = 'Textarea';

export default Input;
