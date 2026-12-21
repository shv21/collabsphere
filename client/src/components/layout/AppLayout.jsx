import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export const AppLayout = () => {
  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden text-slate-200">
      {/* Ambient background layers */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-ink-950" aria-hidden="true">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute inset-0 bg-grid-pattern opacity-70" />
        <div className="absolute -top-40 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />
      </div>

      <Navbar />

      <main className="relative flex-1 flex flex-col">
        <Outlet />
      </main>

      <footer className="relative border-t border-line/60 py-5 px-5 text-center text-[11px] text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} CollabSphere — Workspace for developers &amp; engineering teams</span>
          <span className="font-mono text-[10px] tracking-wide text-slate-600">
            React · Vite · Tailwind · Express · Gemini AI
          </span>
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;
