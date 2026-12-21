import React, { useEffect, useRef, useState } from 'react';
import { Plus, LogOut, FolderGit2, Menu, X, ChevronDown, LayoutDashboard } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/format';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);

  const closeMenus = () => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  };

  // Close menus whenever the route changes.
  useEffect(() => {
    closeMenus();
  }, [location.pathname]);

  // Dismiss the user menu on outside click / Escape.
  useEffect(() => {
    if (!userMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        !menuButtonRef.current?.contains(event.target)
      ) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    closeMenus();
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-[13px] font-medium transition-all duration-150 ${
      isActive
        ? 'bg-white/[0.06] text-slate-50 shadow-inner-top ring-1 ring-inset ring-white/[0.06]'
        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line/70 bg-ink-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand + desktop nav */}
        <div className="flex min-w-0 items-center gap-6">
          <Logo to={user ? '/dashboard' : '/login'} />

          {user && (
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              <NavLink to="/dashboard" end className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Projects
              </NavLink>
              <NavLink to="/projects/new" className={navLinkClass}>
                <Plus className="w-4 h-4" />
                New project
              </NavLink>
            </nav>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {user ? (
            <>
              <Button
                size="sm"
                variant="primary"
                icon={Plus}
                onClick={() => navigate('/projects/new')}
                className="hidden sm:inline-flex"
              >
                New Project
              </Button>

              <div className="relative">
                <button
                  ref={menuButtonRef}
                  type="button"
                  onClick={() => setUserMenuOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-xl border border-line-strong/70 bg-ink-850/80 py-1 pl-1 pr-2.5 text-left transition-all hover:border-indigo-400/35 hover:bg-ink-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  aria-label={`Account menu for ${user.name || 'user'}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-[11px] font-bold text-white shadow-subtle">
                    {getInitials(user.name)}
                  </span>
                  <span className="hidden max-w-[110px] truncate text-xs font-medium text-slate-200 md:inline-block">
                    {user.name}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {userMenuOpen && (
                  <div
                    ref={menuRef}
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-line-strong/80 bg-ink-850/95 shadow-elevated backdrop-blur-xl animate-fade-in-scale"
                  >
                    <div className="border-b border-line/80 px-4 py-3.5">
                      <p className="truncate text-sm font-semibold text-slate-100">{user.name}</p>
                      <p className="truncate text-xs text-slate-500 mt-0.5">{user.email}</p>
                    </div>
                    <div className="p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigate('/dashboard')}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-slate-50"
                      >
                        <FolderGit2 className="h-4 w-4 text-slate-400" />
                        All projects
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigate('/projects/new')}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-slate-50"
                      >
                        <Plus className="h-4 w-4 text-slate-400" />
                        Create project
                      </button>
                    </div>
                    <div className="border-t border-line/80 p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-rose-300 transition-colors hover:bg-rose-500/10"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-strong/70 bg-ink-850/70 text-slate-300 transition-colors hover:bg-ink-800 hover:text-white"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 text-[13px]">
              <NavLink
                to="/login"
                className="rounded-xl px-3 py-1.5 font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-3.5 py-1.5 font-medium text-white shadow-glow border border-indigo-400/40 transition-all hover:from-indigo-400 hover:to-indigo-500"
              >
                Get started
              </NavLink>
            </div>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {user && mobileOpen && (
        <nav
          id="mobile-navigation"
          className="md:hidden border-t border-line/70 bg-ink-900/95 px-4 py-3 backdrop-blur-xl animate-fade-in"
          aria-label="Mobile navigation"
        >
          <div className="mb-2 flex items-center gap-3 rounded-xl border border-line/80 bg-ink-850/70 px-3 py-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-slate-100">{user.name}</p>
              <p className="truncate text-[11px] text-slate-500">{user.email}</p>
            </div>
          </div>
          <div className="space-y-1">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                  isActive ? 'bg-indigo-500/15 text-indigo-200' : 'text-slate-300 hover:bg-white/[0.05]'
                }`
              }
            >
              <FolderGit2 className="h-4 w-4" />
              Projects
            </NavLink>
            <button
              type="button"
              onClick={() => {
                closeMenus();
                navigate('/projects/new');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-slate-300 transition-colors hover:bg-white/[0.05]"
            >
              <Plus className="h-4 w-4" />
              New project
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-rose-300 transition-colors hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
