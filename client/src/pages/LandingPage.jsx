import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ROLE_TABS = [
  {
    id: 'citizen',
    label: 'Citizen Reporting',
    Icon: User,
    activeClass: 'border-sky-600 bg-sky-600 text-white shadow-sm shadow-sky-600/25',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700',
    badge: 'Citizen Workflow',
    badgeClass: 'bg-sky-50 text-sky-700',
    title: 'Report illegal dumping & track cleanups in 30 seconds',
    points: [
      'Capture live camera evidence or upload photos directly from mobile/desktop',
      'Auto-detect GPS coordinates with one click or fine-tune the OpenStreetMap pin',
      'Watch status move from Pending → In Progress → Resolved with crew remarks',
    ],
  },
  {
    id: 'admin',
    label: 'Municipal Dispatch',
    Icon: Truck,
    activeClass: 'border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/25',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800',
    badge: 'Sanitation Control',
    badgeClass: 'bg-amber-50 text-amber-800',
    title: 'Coordinate city-wide cleanup crews on a live spatial map',
    points: [
      'Inspect color-coded OpenStreetMap pins by ward, waste category, and urgency',
      'Filter the queue instantly by clicking KPI summary cards or status tabs',
      'Log dispatch notes and transition tickets from Pending to In Progress',
    ],
  },
  {
    id: 'verify',
    label: 'Before & After Proof',
    Icon: ClipboardCheck,
    activeClass: 'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/25',
    idleClass:
      'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700',
    badge: 'Verified Accountability',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    title: 'Close every ticket with visual cleanup verification',
    points: [
      'Municipal crews upload an After-Cleanup proof photo before marking Resolved',
      'Citizens inspect side-by-side images or drag the interactive Before & After slider',
      'Live city resolution metrics update automatically on the home snapshot',
    ],
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('citizen');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });

  useEffect(() => {
    api
      .get('/reports/stats')
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  const primaryAction = user
    ? user.role === 'admin'
      ? { label: 'Open Admin Dashboard', to: '/admin' }
      : { label: 'Report Garbage Now', to: '/report' }
    : { label: 'Get Started as Citizen', to: '/login' };

  return (
    <div className="bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(#34d399_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Municipal Sanitation &amp; Citizen Reporting
              </div>

              <h1 className="font-display mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Spot Waste. Pin GPS.{' '}
                <span className="text-emerald-400">Verify Cleanup.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                CivicClean connects residents and municipal sanitation teams in real time. Snap a
                photo with automatic GPS tagging, track crew dispatch on live OpenStreetMap pins,
                and verify results with Before &amp; After cleanup proof.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to={primaryAction.to}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-xl hover:shadow-emerald-400/30 active:scale-[0.98] sm:w-auto"
                >
                  {primaryAction.label}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                {!user && (
                  <Link
                    to="/login?role=admin"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-slate-800 hover:shadow-lg active:scale-[0.98] sm:w-auto"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Municipal Admin Portal
                  </Link>
                )}

                {user?.role === 'citizen' && (
                  <Link
                    to="/my-complaints"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-slate-800 hover:shadow-lg active:scale-[0.98] sm:w-auto"
                  >
                    View My Complaints
                  </Link>
                )}
              </div>
            </div>

            {/* Live Stats Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-300">
                    Live City Snapshot
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    Real-time DB
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3.5">
                  <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-white/25 hover:bg-slate-900/80 hover:shadow-lg">
                    <p className="text-xs text-slate-400">Total Reports</p>
                    <p className="font-display mt-1 text-3xl font-extrabold text-white">
                      {stats.total}
                    </p>
                  </div>
                  <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-rose-400/40 hover:bg-rose-500/15 hover:shadow-lg">
                    <p className="text-xs text-rose-200">Pending</p>
                    <p className="font-display mt-1 text-3xl font-extrabold text-rose-300">
                      {stats.pending}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-amber-400/40 hover:bg-amber-500/15 hover:shadow-lg">
                    <p className="text-xs text-amber-200">In Progress</p>
                    <p className="font-display mt-1 text-3xl font-extrabold text-amber-300">
                      {stats.inProgress}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-emerald-500/15 hover:shadow-lg">
                    <p className="text-xs text-emerald-200">Resolved</p>
                    <p className="font-display mt-1 text-3xl font-extrabold text-emerald-300">
                      {stats.resolved}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            End-to-End Civic Transparency
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Designed for mobile field reporting by citizens and spatial dispatch monitoring by
            municipal administrators.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-rose-200 hover:shadow-lg">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <Camera className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
              1. Camera &amp; GPS Capture
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Citizens capture waste directly from a mobile camera, tag exact coordinates via
              one-click Browser Geolocation, and categorize waste type.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-200 hover:shadow-lg">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <MapPin className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
              2. Interactive Map Dispatch
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Municipal admins inspect color-coded OpenStreetMap pins, filter priority complaints,
              and update status from Pending to In Progress.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-200 hover:shadow-lg">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
              3. Before &amp; After Proof
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Crews upload post-cleanup proof photos when closing a ticket. Citizens verify the
              result using the Before &amp; After comparison slider.
            </p>
          </div>
        </div>

        {/* Interactive Feature Tabs */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Explore Platform Capabilities
              </h3>
              <p className="text-xs text-slate-500">
                Select a tab to preview how each role uses CivicClean.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ROLE_TABS.map(({ id, label, Icon, activeClass, idleClass }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    activeTab === id ? activeClass : idleClass
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const current = ROLE_TABS.find((t) => t.id === activeTab) || ROLE_TABS[0];
            return (
              <div key={current.id} className="animate-fade-slide-up mt-5 grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${current.badgeClass}`}
                  >
                    {current.badge}
                  </span>
                  <h4 className="font-display mt-3 text-xl font-bold text-slate-900">
                    {current.title}
                  </h4>
                </div>
                <ul className="space-y-2.5 lg:col-span-7">
                  {current.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })()}
        </div>

        {/* Roles Card */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-md">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                Citizen Portal
              </span>
              <h3 className="font-display mt-3 text-xl font-bold text-slate-900">
                Report &amp; Track Neighborhood Issues
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Submit geotagged garbage reports in under 30 seconds and receive live status
                updates from dispatch to resolution.
              </p>
            </div>
            <div className="mt-5">
              <Link
                to={user?.role === 'citizen' ? '/report' : '/login?role=citizen'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
              >
                Continue as Citizen{' '}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Truck className="h-3.5 w-3.5" />
                Municipal Admin
              </span>
              <h3 className="font-display mt-3 text-xl font-bold text-slate-900">
                Monitor Wards &amp; Close Tickets
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                View all city complaints on an interactive map, filter by waste category or status,
                and upload cleanup verification photos.
              </p>
            </div>
            <div className="mt-5">
              <Link
                to={user?.role === 'admin' ? '/admin' : '/login?role=admin'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
              >
                Continue as Municipal Admin{' '}
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
