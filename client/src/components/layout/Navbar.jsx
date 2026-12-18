import React, { useState } from 'react';
import { Terminal, Plus, LogOut, FolderGit2, Menu, X } from 'lucide-react';
import {
  Link as RouterLink,
  NavLink,
  useNavigate as useRouterNavigate,
} from 'react-router-dom';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useRouterNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 font-medium transition-all duration-150 ${
      isActive
        ? 'text-indigo-200 bg-indigo-500/10'
        : 'text-slate-400 hover:text-slate-100 hover:bg-[#161b26]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#202634] bg-[#0c0e12]/85 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-6 min-w-0">
          <RouterLink
            to="/dashboard"
            className="flex items-center gap-2.5 group select-none shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500/25 to-indigo-800/10 border border-indigo-500/30 flex items-center justify-center text-indigo-300 group-hover:border-indigo-400/60 group-hover:from-indigo-500/35 transition-all duration-150 shadow-[0_0_18px_-6px_rgba(99,102,241,0.7)]">
              <Terminal className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-slate-100 flex items-center gap-1.5">
                CollabSphere
                <span className="text-[10px] font-mono font-normal uppercase px-1.5 py-0.5 rounded bg-indigo-950/70 border border-indigo-800/40 text-indigo-300">
                  v1.0
                </span>
              </span>
            </div>
          </RouterLink>

          {user && (
            <nav className="hidden md:flex items-center gap-1 text-xs" aria-label="Main navigation">
              <NavLink to="/dashboard" end className={navLinkClass}>
                <FolderGit2 className="w-3.5 h-3.5" />
                Projects
              </NavLink>
            </nav>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <Button
                size="sm"
                variant="primary"
                icon={Plus}
                onClick={() => navigate('/projects/new')}
                className="hidden sm:inline-flex text-xs"
              >
                New Project
              </Button>

              <div className="flex items-center gap-2 pl-2 border-l border-[#202634]">
                <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[#12161f] border border-[#222938] shadow-subtle">
                  <div className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-300 font-mono text-[11px] flex items-center justify-center font-semibold shrink-0">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="text-xs text-slate-300 max-w-[120px] truncate hidden md:inline-block font-medium">
                    {user.name}
                  </span>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="hidden sm:inline-flex text-slate-400 hover:text-rose-400 p-1.5 h-8 w-8 rounded-lg"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </Button>

                <button
                  type="button"
                  onClick={() => setMobileOpen((open) => !open)}
                  className="sm:hidden p-2 rounded-lg text-slate-300 hover:bg-[#161b26] hover:text-white transition-colors"
                  aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                  aria-expanded={mobileOpen}
                >
                  {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <RouterLink
                to="/login"
                className="px-3 py-1.5 text-slate-400 hover:text-white rounded-lg transition-colors font-medium"
              >
                Sign in
              </RouterLink>
              <RouterLink
                to="/register"
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all duration-150 font-medium shadow-subtle border border-indigo-500/40 active:scale-[0.98]"
              >
                Get Started
              </RouterLink>
            </div>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {user && mobileOpen && (
        <nav
          className="sm:hidden border-t border-[#202634] bg-[#0f131a] px-4 py-3 space-y-1 animate-fade-in"
          aria-label="Mobile navigation"
        >
          <NavLink to="/dashboard" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <FolderGit2 className="w-4 h-4" />
            Projects
          </NavLink>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('/projects/new');
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 font-medium text-slate-400 hover:text-slate-100 hover:bg-[#161b26] transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 font-medium text-rose-400 hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
