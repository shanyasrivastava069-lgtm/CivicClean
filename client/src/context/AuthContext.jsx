import { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, KeyRound, Mail, ShieldCheck, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_EMAIL = 'admin@civicclean.org';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'admin' ? 'admin' : 'citizen';
  const passwordInputRef = useRef(null);

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialRole === 'admin' ? ADMIN_EMAIL : '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSelectRole = (nextRole) => {
    setRole(nextRole);
    setError('');
    if (nextRole === 'admin') {
      setEmail(ADMIN_EMAIL);
      setPassword('');
      setTimeout(() => passwordInputRef.current?.focus(), 0);
    } else if (email === ADMIN_EMAIL) {
      setEmail('');
      setPassword('');
    }
  };

  const fillCitizenDemo = () => {
    setMode('login');
    setRole('citizen');
    setError('');
    setEmail('citizen@civicclean.org');
    setPassword('Citizen@123');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user =
        mode === 'login'
          ? await login({ email, password, role })
          : await register({ name, email, password });

      navigate(user.role === 'admin' ? '/admin' : '/my-complaints', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center px-4 py-10 sm:px-6">
      <div className="grid w-full gap-8 lg:grid-cols-12">
        {/* Left Info + Demo Credentials */}
        <div className="flex flex-col justify-center space-y-6 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              Role-Based Access
            </span>
            <h1 className="font-display mt-3 text-3xl font-extrabold text-slate-900">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in as a Citizen to report waste and track cleanups, or as a Municipal Admin to
              manage city-wide dispatches.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Quick Demo Account
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Click below to autofill demo citizen credentials, or register a new citizen account:
            </p>
            <div className="mt-3">
              <button
                type="button"
                onClick={fillCitizenDemo}
                className="group flex w-full items-center justify-between rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-100/70 hover:shadow-md active:scale-[0.98]"
              >
                <div>
                  <p className="text-xs font-bold text-sky-900">Demo Citizen</p>
                  <p className="text-[11px] text-sky-700">citizen@civicclean.org</p>
                </div>
                <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200 transition-colors group-hover:bg-sky-600 group-hover:text-white group-hover:ring-sky-600">
                  Fill
                </span>
              </button>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              Municipal Admin sign-in requires authorized credentials; new public accounts are
              created as Citizen only.
            </p>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                  mode === 'login'
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setRole('citizen');
                  if (email === ADMIN_EMAIL) {
                    setEmail('');
                    setPassword('');
                  }
                  setError('');
                }}
                className={`rounded-lg py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                  mode === 'register'
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                Register
              </button>
            </div>

            {/* Role Toggle (Sign In) or Citizen-only badge (Register) */}
            {mode === 'login' ? (
              <div className="mt-5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Select Role
                </label>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectRole('citizen')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                      role === 'citizen'
                        ? 'border-sky-600 bg-sky-600 text-white shadow-sm shadow-sky-600/25'
                        : 'border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700'
                    }`}
                  >
                    <User className="h-4 w-4" />
                    Citizen
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectRole('admin')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                      role === 'admin'
                        ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                        : 'border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Municipal Admin
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs font-semibold text-sky-800">
                <User className="h-4 w-4 shrink-0 text-sky-600" />
                <span>Registering as a Citizen account (admin registration is disabled).</span>
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                  <div className="relative mt-1.5">
                    <UserPlus className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Nair"
                      className="w-full rounded-xl border border-slate-300 py-2.5 pr-3 pl-9 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">Email Address</label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pr-3 pl-9 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                  <input
                    ref={passwordInputRef}
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'login' && role === 'admin'
                        ? 'Enter admin password'
                        : 'Minimum 6 characters'
                    }
                    className="w-full rounded-xl border border-slate-300 py-2.5 pr-3 pl-9 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/20 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? `Sign In as ${role === 'admin' ? 'Admin' : 'Citizen'}`
                    : 'Create Citizen Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
