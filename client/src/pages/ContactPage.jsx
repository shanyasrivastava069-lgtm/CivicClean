import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MessageSquareText,
  Send,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const DEVELOPER_EMAIL = 'shanyasrivastava069@gmail.com';
const ISSUE_TYPES = [
  'Bug Report',
  'Map / GPS Issue',
  'Feature Request',
  'Account / Login Help',
  'General Feedback',
];

const ISSUE_TAB_STYLES = {
  'Bug Report': {
    active: 'bg-rose-600 text-white shadow-sm shadow-rose-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-rose-50 hover:text-rose-700',
  },
  'Map / GPS Issue': {
    active: 'bg-sky-600 text-white shadow-sm shadow-sky-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-sky-50 hover:text-sky-700',
  },
  'Feature Request': {
    active: 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-indigo-50 hover:text-indigo-700',
  },
  'Account / Login Help': {
    active: 'bg-amber-500 text-white shadow-sm shadow-amber-500/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-amber-50 hover:text-amber-800',
  },
  'General Feedback': {
    active: 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-emerald-50 hover:text-emerald-700',
  },
};

export default function ContactPage() {
  const { user } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [issueType, setIssueType] = useState(ISSUE_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const buildMailtoHref = (ticketData) => {
    const subj = `[CivicClean - ${ticketData.issueType}] ${ticketData.subject}`;
    const body = [
      `Issue Category: ${ticketData.issueType}`,
      `From: ${ticketData.name} (${ticketData.email})`,
      '',
      'Issue / Description:',
      ticketData.description,
    ].join('\n');

    return `mailto:${DEVELOPER_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  };

  const buildGmailHref = (ticketData) => {
    const subj = `[CivicClean - ${ticketData.issueType}] ${ticketData.subject}`;
    const body = [
      `Issue Category: ${ticketData.issueType}`,
      `From: ${ticketData.name} (${ticketData.email})`,
      '',
      'Issue / Description:',
      ticketData.description,
    ].join('\n');

    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      DEVELOPER_EMAIL
    )}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await api.post('/contact', {
        name,
        email,
        issueType,
        subject,
        description,
      });
      setSubmittedTicket(res.data.ticket);
      setSubject('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewData = submittedTicket || {
    name: name || 'CivicClean User',
    email: email || 'not-provided',
    issueType,
    subject: subject || 'Issue / Feedback',
    description: description || '',
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          <MessageSquareText className="h-3.5 w-3.5" />
          Developer Support
        </span>
        <h1 className="font-display mt-3 text-3xl font-extrabold text-slate-900">
          Contact Me
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Found a bug, GPS/map glitch, or have a feature idea? Send an issue or description directly
          to the developer.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Developer Contact Card */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="font-display mt-4 text-lg font-bold text-slate-900">
              Developer Email
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              All issues and feedback submitted here are addressed to:
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <a
                href={`mailto:${DEVELOPER_EMAIL}`}
                className="truncate text-sm font-semibold text-emerald-700 hover:underline"
              >
                {DEVELOPER_EMAIL}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={buildMailtoHref(previewData)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/40 hover:shadow-xs active:scale-[0.98]"
              >
                <Mail className="h-3.5 w-3.5 text-emerald-600" />
                Email App
              </a>
              <a
                href={buildGmailHref(previewData)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/40 hover:shadow-xs active:scale-[0.98]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-emerald-600" />
                Open in Gmail
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              What You Can Report
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li>• Camera upload or image preview issues on mobile/desktop</li>
              <li>• GPS location tagging or Leaflet map pin inaccuracies</li>
              <li>• Login, registration, or role dashboard permissions</li>
              <li>• New feature ideas for citizens or municipal admins</li>
            </ul>
          </div>
        </div>

        {/* Right Issue Submission Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Send Issue or Description
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Fill out the form below to log your issue and generate a ready-to-send email to{' '}
              <span className="font-semibold text-slate-700">{DEVELOPER_EMAIL}</span>.
            </p>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {submittedTicket && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-bold">
                      Issue #{submittedTicket.id} recorded for {DEVELOPER_EMAIL}
                    </p>
                    <p className="mt-1 text-emerald-800">
                      Want to also send it directly from your inbox? Use one of the pre-filled
                      buttons below:
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={buildMailtoHref(submittedTicket)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Send via Mail App
                  </a>
                  <a
                    href={buildGmailHref(submittedTicket)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100/60"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Send via Gmail
                  </a>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Your Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Your Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Issue Type</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ISSUE_TYPES.map((type) => {
                    const style = ISSUE_TAB_STYLES[type];
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setIssueType(type)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                          issueType === type ? style.active : style.idle
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Subject</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of the issue or feedback"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Issue / Detailed Description
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what happened, steps to reproduce, or your suggestion..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/20 active:scale-[0.98] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : `Send to Developer (${DEVELOPER_EMAIL})`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
