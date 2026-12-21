import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, Check } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { AuthLayout } from '../components/layout/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PERKS = ['Unlimited projects', 'Markdown docs & code files', 'Gemini AI assistant'];

export const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, user, loading: authLoading } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!name.trim()) {
      errs.name = 'Full name is required';
    } else if (name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters';
    }

    if (!email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Enter a valid email address';
    }

    if (!password) {
      errs.password = 'Password is required';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      success('Account created successfully!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (!authLoading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthLayout>
      <div className="relative overflow-hidden rounded-2xl border border-line-strong/70 bg-ink-850/85 p-6 sm:p-8 shadow-elevated backdrop-blur-xl animate-fade-in-up">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" aria-hidden="true" />

        <div className="mb-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200">
            Get started free
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em] text-slate-50">
            Create your account
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-400">
            Set up a developer workspace in less than a minute.
          </p>

          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
            {PERKS.map((perk) => (
              <li key={perk} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        {serverError && (
          <Alert variant="danger" className="mb-5">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full name"
            id="name"
            type="text"
            placeholder="Ada Lovelace"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            error={errors.name}
            icon={User}
            required
            autoComplete="name"
          />

          <Input
            label="Email address"
            id="email"
            type="email"
            placeholder="developer@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError('email');
            }}
            error={errors.email}
            icon={Mail}
            required
            autoComplete="email"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Password"
              id="password"
              type="password"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError('password');
              }}
              error={errors.password}
              icon={Lock}
              required
              autoComplete="new-password"
            />

            <Input
              label="Confirm password"
              id="confirmPassword"
              type="password"
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearError('confirmPassword');
              }}
              error={errors.confirmPassword}
              icon={Lock}
              required
              autoComplete="new-password"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-1"
            isLoading={loading}
            iconRight={ArrowRight}
          >
            Create account
          </Button>
        </form>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-slate-500">
          By creating an account you agree to keep project content respectful and secure.
        </p>

        <div className="mt-5 pt-5 border-t border-line/80 text-center text-[13px] text-slate-400">
          <span>Already have an account? </span>
          <Link to="/login" className="font-semibold text-indigo-300 hover:text-indigo-200 transition-colors">
            Sign in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default RegisterPage;
