import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Camera,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Recycle,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
      isActive
        ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
        : 'text-slate-600 hover:-translate-y-0.5 hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-600 active:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-slate-900"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
            <Recycle className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-base font-bold tracking-tight transition-colors group-hover:text-emerald-700">
              CivicClean
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Waste Monitoring
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Overview
          </NavLink>

          {user?.role === 'citizen' && (
            <>
              <NavLink to="/report" className={navLinkClass}>
                <Camera className="h-4 w-4" />
                Report Garbage
              </NavLink>
              <NavLink to="/my-complaints" className={navLinkClass}>
                <ClipboardList className="h-4 w-4" />
                My Complaints
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Admin Dashboard
            </NavLink>
          )}
        </nav>

        {/* Desktop Auth & Contact */}
        <div className="hidden items-center gap-2.5 md:flex">
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                isActive
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                  : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-xs active:bg-emerald-600 active:text-white'
              }`
            }
          >
            <Mail className="h-4 w-4" />
            Contact Me
          </NavLink>

          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                ) : (
                  <User className="h-4 w-4 text-sky-600" />
                )}
                <span className="font-semibold text-slate-800">{user.name}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 ring-1 ring-slate-200">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-xs active:scale-[0.98]"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/20 active:scale-[0.98]"
            >
              <LogIn className="h-4 w-4" />
              Sign in / Register
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 transition-colors duration-200 hover:bg-slate-100 active:scale-95 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade-slide-down border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Overview
            </NavLink>
            {user?.role === 'citizen' && (
              <>
                <NavLink
                  to="/report"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <Camera className="h-4 w-4" />
                  Report Garbage
                </NavLink>
                <NavLink
                  to="/my-complaints"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <ClipboardList className="h-4 w-4" />
                  My Complaints
                </NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin Dashboard
              </NavLink>
            )}
          </div>

          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Mail className="h-4 w-4" />
              Contact Me
            </Link>
            {user ? (
              <div className="flex items-center justify-between">
                <div className="text-xs">
                  <p className="font-semibold text-slate-800">{user.name}</p>
                  <p className="uppercase tracking-wider text-slate-500">{user.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" />
                Sign in / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
