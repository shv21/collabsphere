import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { AuthLayout } from '../components/layout/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, user, loading: authLoading } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Enter a valid email address';
    }
    if (!password) {
      errs.password = 'Password is required';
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
      await login(email, password);
      success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  if (!authLoading && user) {
    return <Navigate to={from} replace />;
  }

  return (
    <AuthLayout>
      <div className="relative overflow-hidden rounded-2xl border border-line-strong/70 bg-ink-850/85 p-6 sm:p-8 shadow-elevated backdrop-blur-xl animate-fade-in-up">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" aria-hidden="true" />

        <div className="mb-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200">
            Welcome back
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em] text-slate-50">
            Sign in to your workspace
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-400">
            Pick up where you left off with your projects, notes, and AI tools.
          </p>
        </div>

        {serverError && (
          <Alert variant="danger" className="mb-5">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Email address"
            id="email"
            type="email"
            placeholder="developer@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={errors.email}
            icon={Mail}
            required
            autoComplete="email"
          />

          <Input
            label="Password"
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={errors.password}
            icon={Lock}
            required
            autoComplete="current-password"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-1"
            isLoading={loading}
            iconRight={ArrowRight}
          >
            Sign in
          </Button>
        </form>

        <div className="mt-6 flex items-center gap-2 rounded-xl border border-line/80 bg-ink-900/50 px-3.5 py-2.5 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
          <span>Secured with JWT sessions and role-based project access.</span>
        </div>

        <div className="mt-6 pt-5 border-t border-line/80 text-center text-[13px] text-slate-400">
          <span>New to CollabSphere? </span>
          <Link to="/register" className="font-semibold text-indigo-300 hover:text-indigo-200 transition-colors">
            Create an account
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
