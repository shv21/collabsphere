import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export const AppLayout = () => {
  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden text-slate-200">
      <div
        className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-40"
        aria-hidden="true"
      />
      <Navbar />
      <main className="relative flex-1 flex flex-col">
        <Outlet />
      </main>
      <footer className="relative border-t border-[#1b202c] py-5 px-6 text-center text-[12px] text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>CollabSphere — Workspace for Developers &amp; Engineering Teams</span>
          <span className="font-mono text-[11px] text-slate-500">
            Node.js · Express · React · Vite · Tailwind · Gemini AI
          </span>
        </div>
      </footer>
    </div>
  );
};
