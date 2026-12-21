import React from 'react';
import { FileText, Files, Sparkles, Globe, Check, ShieldCheck, Zap } from 'lucide-react';
import { Logo } from '../common/Logo';

const FEATURES = [
  {
    icon: FileText,
    title: 'Living technical docs',
    description: 'Markdown notes with live preview and structured decision records.',
  },
  {
    icon: Files,
    title: 'Code & file workspace',
    description: 'Upload source files, preview syntax, and keep everything in context.',
  },
  {
    icon: Sparkles,
    title: 'Gemini AI toolkit',
    description: 'Explain code, generate documentation, and draft READMEs in seconds.',
  },
  {
    icon: Globe,
    title: 'Secure public sharing',
    description: 'Publish read-only documentation through an unguessable link.',
  },
];

const PreviewCard = () => (
  <div className="relative rounded-2xl border border-white/[0.07] bg-ink-850/80 p-4 shadow-elevated backdrop-blur-xl" aria-hidden="true">
    <div className="flex items-center gap-2 pb-3 border-b border-line/70">
      <span className="flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
      </span>
      <span className="ml-1 font-mono text-[11px] text-slate-500">collabsphere / auth-gateway</span>
      <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-200">
        <Sparkles className="h-3 w-3" /> AI
      </span>
    </div>

    <div className="mt-4 grid grid-cols-[92px_1fr] gap-4">
      <div className="space-y-1.5">
        {[
          { label: 'Overview', active: false },
          { label: 'Notes', active: true },
          { label: 'Files', active: false },
          { label: 'Members', active: false },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${
              item.active
                ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/25'
                : 'text-slate-500'
            }`}
          >
            {item.label}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-line/80 bg-ink-900/70 p-3.5">
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-28 rounded-full bg-slate-200/80" />
          <div className="h-4 w-14 rounded-full bg-emerald-500/15 border border-emerald-400/25" />
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-slate-700/70" />
          <div className="h-1.5 w-11/12 rounded-full bg-slate-700/60" />
          <div className="h-1.5 w-4/5 rounded-full bg-slate-700/50" />
        </div>
        <div className="mt-4 rounded-lg border border-line/70 bg-ink-950/70 p-2.5 font-mono text-[10px] leading-relaxed text-slate-500">
          <span className="text-indigo-300">POST</span> /api/auth/login
          <br />
          <span className="text-emerald-300">200 OK</span> · token issued
        </div>
      </div>
    </div>

    <div className="pointer-events-none absolute -bottom-5 -right-4 flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-ink-800/95 px-3 py-2 shadow-elevated animate-float">
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
        <Check className="h-3.5 w-3.5" />
      </span>
      <div className="text-[11px] leading-tight">
        <p className="font-semibold text-slate-100">README generated</p>
        <p className="text-slate-500">Saved to project</p>
      </div>
    </div>
  </div>
);

export const AuthLayout = ({ children }) => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950 text-slate-200">
      {/* Ambient backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute inset-0 bg-grid-pattern opacity-80" />
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-indigo-600/20 blur-[110px]" />
        <div className="absolute bottom-0 right-0 h-96 w-96 translate-x-1/3 translate-y-1/3 rounded-full bg-violet-600/15 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col lg:flex-row">
        {/* Brand / value panel (desktop) */}
        <section className="hidden lg:flex lg:w-[48%] flex-col justify-between px-10 py-12 xl:px-14">
          <Logo to="/login" />

          <div className="max-w-lg py-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium text-indigo-200">
              <Zap className="h-3 w-3" /> Developer collaboration, unified
            </span>
            <h2 className="mt-5 font-display text-4xl xl:text-[42px] font-extrabold leading-[1.12] tracking-[-0.03em] text-slate-50">
              Your engineering context,{' '}
              <span className="gradient-text">finally in one place.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
              CollabSphere brings project docs, source files, team access, and AI assistance into a focused workspace built for developers.
            </p>

            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-strong/80 bg-ink-850/80 text-indigo-300 shadow-inner-top">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-slate-100">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="max-w-xl">
            <PreviewCard />
            <p className="mt-6 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/80" />
              JWT authentication, role-based access control, and sanitized public sharing built in.
            </p>
          </div>
        </section>

        {/* Form panel */}
        <section className="flex flex-1 flex-col">
          <div className="flex items-center justify-between px-5 pt-6 sm:px-8 lg:hidden">
            <Logo to="/login" />
          </div>

          <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-10">
            <div className="w-full max-w-md">{children}</div>
          </div>

          <p className="px-6 pb-6 text-center text-[11px] text-slate-600 lg:hidden">
            Projects · Markdown notes · Code uploads · Gemini AI
          </p>
        </section>
      </div>
    </div>
  );
};

export default AuthLayout;
