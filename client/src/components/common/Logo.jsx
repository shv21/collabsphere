import React from 'react';
import { Link } from 'react-router-dom';

export const LogoMark = ({ className = 'w-9 h-9', iconClassName = 'w-[18px] h-[18px]' }) => (
  <span
    className={`relative inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-glow ring-1 ring-inset ring-white/20 shrink-0 ${className}`}
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={iconClassName}
    >
      <path d="m8 8-4 4 4 4" />
      <path d="m16 8 4 4-4 4" />
      <path d="m13.5 5-3 14" />
    </svg>
  </span>
);

export const Logo = ({ to = '/dashboard', compact = false, className = '' }) => (
  <Link
    to={to}
    className={`group inline-flex items-center gap-2.5 select-none rounded-xl ${className}`}
    aria-label="CollabSphere home"
  >
    <LogoMark className="w-9 h-9 transition-transform duration-200 group-hover:scale-[1.04]" />
    {!compact && (
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-extrabold tracking-tight text-slate-50">
          Collab<span className="text-indigo-300">Sphere</span>
        </span>
        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
          Dev workspace
        </span>
      </span>
    )}
  </Link>
);

export default Logo;
