import fs from 'node:fs';
import path from 'node:path';

const svgTemplate = ({ bgTop, bgBottom, accent, title, subtitle, badge, variant }) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="100%" stop-color="${bgBottom}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="520" fill="url(#sky)"/>
  <rect x="0" y="340" width="800" height="180" fill="#334155"/>
  <rect x="0" y="330" width="800" height="14" fill="#94a3b8"/>
  ${
    variant === 'clean'
      ? `
      <circle cx="670" cy="110" r="46" fill="#fde047" opacity="0.9"/>
      <rect x="110" y="250" width="70" height="90" rx="10" fill="#16a34a"/>
      <rect x="104" y="240" width="82" height="14" rx="5" fill="#15803d"/>
      <path d="M135 288 l12 12 l22 -24" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="260" y="295" width="320" height="45" rx="8" fill="#10b981" opacity="0.22"/>
      <text x="420" y="324" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" font-weight="700" fill="#ecfdf5">SITE CLEARED &amp; SANITIZED</text>
      `
      : `
      <rect x="120" y="235" width="90" height="105" rx="8" fill="#475569"/>
      <rect x="112" y="222" width="106" height="16" rx="4" fill="#1e293b"/>
      <ellipse cx="320" cy="332" rx="95" ry="38" fill="#78350f"/>
      <circle cx="290" cy="306" r="26" fill="${accent}"/>
      <circle cx="338" cy="296" r="30" fill="#eab308"/>
      <circle cx="385" cy="316" r="24" fill="#64748b"/>
      <rect x="425" y="288" width="44" height="44" rx="6" transform="rotate(14 447 310)" fill="#f97316"/>
      <circle cx="255" cy="322" r="18" fill="#22c55e" opacity="0.8"/>
      `
  }
  <rect x="28" y="28" width="190" height="36" rx="18" fill="${accent}"/>
  <text x="123" y="51" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#ffffff">${badge}</text>
  <rect x="28" y="405" width="744" height="86" rx="14" fill="rgba(15, 23, 42, 0.82)"/>
  <text x="52" y="442" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#f8fafc">${title}</text>
  <text x="52" y="472" font-family="system-ui, sans-serif" font-size="15" fill="#cbd5e1">${subtitle}</text>
</svg>`;

export function ensureSeedImages(uploadsDir) {
  fs.mkdirSync(uploadsDir, { recursive: true });

  const assets = [
    {
      filename: 'seed-waste-1.svg',
      spec: {
        bgTop: '#fee2e2',
        bgBottom: '#fecaca',
        accent: '#dc2626',
        badge: 'PENDING REPORT',
        title: 'Overflowing Roadside Bin — Market Cross',
        subtitle: 'Mixed municipal & plastic waste blocking pedestrian footpath',
        variant: 'waste',
      },
    },
    {
      filename: 'seed-waste-2.svg',
      spec: {
        bgTop: '#fef3c7',
        bgBottom: '#fde68a',
        accent: '#d97706',
        badge: 'IN PROGRESS',
        title: 'Illegal Construction Debris Dump',
        subtitle: 'Assigned to Zone-B Sanitation Crew for tipper pickup',
        variant: 'waste',
      },
    },
    {
      filename: 'seed-waste-3.svg',
      spec: {
        bgTop: '#ffedd5',
        bgBottom: '#fed7aa',
        accent: '#ea580c',
        badge: 'BEFORE CLEANUP',
        title: 'Organic Market Waste Pile',
        subtitle: 'Captured at 07:45 AM near Central Bus Bay',
        variant: 'waste',
      },
    },
    {
      filename: 'seed-clean-3.svg',
      spec: {
        bgTop: '#dcfce7',
        bgBottom: '#bbf7d0',
        accent: '#16a34a',
        badge: 'AFTER CLEANUP',
        title: 'Central Bus Bay Cleared & Disinfected',
        subtitle: 'Verified by Municipal Crew #14 — zero residual waste',
        variant: 'clean',
      },
    },
    {
      filename: 'seed-waste-4.svg',
      spec: {
        bgTop: '#e0f2fe',
        bgBottom: '#bae6fd',
        accent: '#0284c7',
        badge: 'BEFORE CLEANUP',
        title: 'E-Waste & Packaging Near Tech Park',
        subtitle: 'Discarded cartons and broken electronics beside storm drain',
        variant: 'waste',
      },
    },
    {
      filename: 'seed-clean-4.svg',
      spec: {
        bgTop: '#d1fae5',
        bgBottom: '#a7f3d0',
        accent: '#059669',
        badge: 'AFTER CLEANUP',
        title: 'Tech Park Drain Perimeter Restored',
        subtitle: 'Sorted e-waste sent to certified recycler; area swept clean',
        variant: 'clean',
      },
    },
  ];

  for (const item of assets) {
    const targetPath = path.join(uploadsDir, item.filename);
    if (!fs.existsSync(targetPath)) {
      fs.writeFileSync(targetPath, svgTemplate(item.spec), 'utf8');
    }
  }
}
