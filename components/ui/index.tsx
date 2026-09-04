'use client';
import type { ButtonHTMLAttributes, HTMLAttributes } from 'react';

// ── Button ──────────────────────────────────────────────────
type BtnVariant = 'primary' | 'ghost' | 'danger' | 'success';
type BtnSize    = 'sm' | 'md' | 'lg';

const btnBase = 'inline-flex items-center justify-center font-ui font-medium rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
const btnVariants: Record<BtnVariant, string> = {
  primary: 'bg-ink text-surface hover:bg-ink-soft dark:bg-ink dark:text-surface',
  ghost:   'bg-surface-alt text-ink hover:bg-border dark:bg-surface-alt dark:text-ink',
  danger:  'bg-danger text-white hover:opacity-90',
  success: 'bg-success text-white hover:opacity-90',
};
const btnSizes: Record<BtnSize, string> = {
  sm: 'text-[12px] px-3 py-1.5 gap-1.5',
  md: 'text-[13px] px-4 py-2 gap-2',
  lg: 'text-[14px] px-5 py-2.5 gap-2',
};

export function Btn({
  variant = 'primary', size = 'md', children, className = '', ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: BtnSize }) {
  return (
    <button
      className={`${btnBase} ${btnVariants[variant]} ${btnSizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// ── Card ────────────────────────────────────────────────────
export function Card({ children, className = '', onClick }: HTMLAttributes<HTMLDivElement> & { onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`bg-surface border border-border rounded-xl shadow-card ${onClick ? 'cursor-pointer hover:border-border-strong transition-colors' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

// ── Chip ────────────────────────────────────────────────────
export function Chip({ children, active, onClick, className = '' }: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-[12px] font-ui font-medium border transition-colors
        ${active
          ? 'bg-ink text-surface border-ink'
          : 'bg-surface text-ink-soft border-border hover:border-border-strong'}
        ${className}`}
    >
      {children}
    </button>
  );
}

// ── ProgressBar ─────────────────────────────────────────────
export function ProgressBar({ value, max, height = 4, color = 'bg-ink' }: {
  value: number; max: number; height?: number; color?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div className="w-full rounded-full overflow-hidden bg-border" style={{ height }}>
      <div className={`h-full rounded-full transition-all duration-300 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

// ── StatusDot ───────────────────────────────────────────────
const dotColors: Record<string, string> = {
  new:      'bg-border',
  learning: 'bg-warm',
  review:   'bg-success',
  mastered: 'bg-ink',
};
export function StatusDot({ state }: { state: string }) {
  return <span className={`inline-block w-2 h-2 rounded-full ${dotColors[state] ?? 'bg-border'}`} />;
}

// ── Toggle ──────────────────────────────────────────────────
export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className={`relative w-10 h-5 rounded-full transition-colors ${value ? 'bg-success' : 'bg-border-strong'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${value ? 'translate-x-5' : ''}`} />
    </button>
  );
}

// ── SectionLabel ────────────────────────────────────────────
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-ui font-bold uppercase tracking-[0.15em] text-ink-faint">
      {children}
    </p>
  );
}
