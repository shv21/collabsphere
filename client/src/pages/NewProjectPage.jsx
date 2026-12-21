import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  Globe,
  Plus,
  FolderPlus,
  FileText,
  Files,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { Input, Textarea } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

const HIGHLIGHTS = [
  {
    icon: FileText,
    title: 'Markdown notes',
    description: 'Capture architecture decisions and API contracts with live preview.',
  },
  {
    icon: Files,
    title: 'Code & file previews',
    description: 'Upload source files and images to preview them in one place.',
  },
  {
    icon: Sparkles,
    title: 'Gemini AI tools',
    description: 'Generate READMEs and technical documentation from project context.',
  },
];

export const NewProjectPage = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { success } = useToast();

  const validate = () => {
    const errs = {};
    if (!name.trim()) {
      errs.name = 'Project name is required';
    } else if (name.trim().length < 3) {
      errs.name = 'Project name must be at least 3 characters';
    } else if (name.trim().length > 100) {
      errs.name = 'Project name cannot exceed 100 characters';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await api.post('/projects', {
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });

      success('Project created successfully!');
      navigate(`/projects/${res.project._id}`);
    } catch (err) {
      setServerError(err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10 animate-fade-in-up">
      <Link
        to="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form card */}
        <section className="surface-panel relative overflow-hidden lg:col-span-7">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-500/[0.08] to-transparent"
            aria-hidden="true"
          />
          <div className="relative p-6 sm:p-8">
            <div className="mb-7 flex items-start gap-4">
              <span
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/25 to-violet-500/10 text-indigo-200 shadow-inner-top"
                aria-hidden="true"
              >
                <FolderPlus className="h-5 w-5" />
              </span>
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-indigo-300">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.9)]"
                    aria-hidden="true"
                  />
                  New workspace
                </p>
                <h1 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em] text-slate-50 sm:text-[28px]">
                  Create a new project
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  Set up a focused workspace for notes, files, and AI-assisted documentation.
                </p>
              </div>
            </div>

            {serverError && (
              <Alert variant="danger" className="mb-6">
                {serverError}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <Input
                label="Project name"
                id="name"
                placeholder="e.g. auth-gateway-service"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                error={errors.name}
                helperText="Use a concise, recognizable technical name"
                required
                autoFocus
              />

              <Textarea
                label="Project description"
                id="description"
                rows={3}
                placeholder="High-level architecture, purpose, and key engineering objectives..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                helperText="Brief summary shown on dashboards and shared overviews"
              />

              {/* Visibility selection */}
              <fieldset className="space-y-2">
                <legend className="text-[13px] font-medium text-slate-300">Visibility</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer select-none items-start gap-3 rounded-xl border p-4 transition-all duration-150 ${
                      !isPublic
                        ? 'border-indigo-400/50 bg-indigo-500/10 shadow-subtle'
                        : 'border-line bg-ink-900/50 hover:border-line-strong'
                    }`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      checked={!isPublic}
                      onChange={() => setIsPublic(false)}
                      className="mt-0.5 h-4 w-4 accent-indigo-500"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                        <Lock className="h-3.5 w-3.5 text-slate-400" />
                        Private project
                      </span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-slate-500">
                        Only explicitly added members can view or edit this project.
                      </span>
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer select-none items-start gap-3 rounded-xl border p-4 transition-all duration-150 ${
                      isPublic
                        ? 'border-indigo-400/50 bg-indigo-500/10 shadow-subtle'
                        : 'border-line bg-ink-900/50 hover:border-line-strong'
                    }`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      checked={isPublic}
                      onChange={() => setIsPublic(true)}
                      className="mt-0.5 h-4 w-4 accent-indigo-500"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                        <Globe className="h-3.5 w-3.5 text-emerald-300" />
                        Public project
                      </span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-slate-500">
                        Read-only public sharing via a secure token link.
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="flex flex-col-reverse gap-2 border-t border-line/80 pt-5 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => navigate('/dashboard')}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" isLoading={loading} icon={Plus}>
                  Create Project
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* Highlights */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="surface-panel p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-100">What you get</h2>
            <ul className="mt-4 space-y-4">
              {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-strong/80 bg-ink-900/70 text-indigo-300 shadow-inner-top"
                    aria-hidden="true"
                  >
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

          <div className="rounded-2xl border border-line/80 bg-ink-850/50 p-4">
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
              You can change visibility and manage collaborators at any time from the project
              workspace.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default NewProjectPage;
