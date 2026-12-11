import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  X,
} from 'lucide-react';
import { validateSensitiveActionReason } from '../../lib/zenyth-logic';
import type { ToastMessage } from '../../types/zenyth';

// --- BUTTON ---
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  pill = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 transition-all duration-150 ease-out active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none cursor-pointer select-none';
  const radius = pill || variant === 'primary' ? 'rounded-full' : 'rounded-[14px]';
  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-4 text-[13px]',
    md: 'h-10 px-4.5 text-sm',
    lg: 'h-11 px-5.5 text-[15px]',
  };
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#C1121F] text-[#FFFFFF] hover:bg-[#A50E1A] dark:hover:bg-[#D91B29] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_18px_-6px_rgba(193,18,31,0.55)]',
    secondary:
      'bg-[var(--z-surface-elevated)] text-[var(--z-text)] hover:bg-[var(--z-surface-hover)] shadow-[var(--z-inner-highlight-soft)] border border-[var(--z-border)]',
    outline:
      'bg-transparent text-[var(--z-text)] hover:bg-[var(--z-surface-elevated)] border border-[var(--z-border-strong)]',
    ghost:
      'bg-transparent text-[var(--z-text-secondary)] hover:text-[var(--z-text)] hover:bg-[var(--z-surface-elevated)]',
    danger:
      'bg-[#C1121F]/12 text-[#C1121F] dark:text-[#FF7A82] border border-[#C1121F]/28 hover:bg-[#C1121F]/20',
  };

  return (
    <button
      className={`${base} ${radius} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// --- SURFACE CARD (Tonal layering + ambient depth, minimal border noise) ---
export interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  feature?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Surface({
  elevated = false,
  feature = false,
  padding = 'md',
  className = '',
  children,
  ...props
}: SurfaceProps) {
  const radius = feature ? 'rounded-[26px]' : 'rounded-[22px]';
  const material = elevated
    ? 'z-material-elevated'
    : feature
    ? 'z-material-feature'
    : 'z-material-card';
  const pad: Record<NonNullable<SurfaceProps['padding']>, string> = {
    none: '',
    sm: 'p-4 sm:p-5',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-7',
  };

  return (
    <div className={`${radius} ${material} ${pad[padding]} ${className}`} {...props}>
      {children}
    </div>
  );
}

// --- INPUT / TEXTAREA / SELECT ---
export function FieldLabel({
  htmlFor,
  children,
  hint,
}: {
  htmlFor: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-2">
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-[var(--z-text)]">
        {children}
      </label>
      {hint && <span className="text-xs text-[var(--z-text-muted)]">{hint}</span>}
    </div>
  );
}

export function Input({
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full h-10.5 px-3.5 rounded-[13px] text-[14px] bg-[var(--z-surface-elevated)] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] border border-[var(--z-border)] focus:border-[#C1121F]/70 focus:outline-none transition-colors ${className}`}
      {...props}
    />
  );
}

export function Textarea({
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full px-3.5 py-2.5 rounded-[13px] text-[14px] bg-[var(--z-surface-elevated)] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] border border-[var(--z-border)] focus:border-[#C1121F]/70 focus:outline-none transition-colors resize-y ${className}`}
      {...props}
    />
  );
}

export function Select({
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`h-10.5 px-3.5 rounded-[13px] text-[14px] bg-[var(--z-surface-elevated)] text-[var(--z-text)] border border-[var(--z-border)] focus:border-[#C1121F]/70 focus:outline-none transition-colors cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

// --- SEGMENTED TABS ---
export interface SegmentedTabsProps<T extends string> {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (val: T) => void;
  ariaLabel: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 p-1.5 rounded-[16px] bg-[var(--z-surface-elevated)] border border-[var(--z-border-subtle)] overflow-x-auto max-w-full"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`px-3.5 py-1.5 rounded-[11px] text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
              active
                ? 'bg-[var(--z-surface)] text-[var(--z-text)] shadow-[var(--z-inner-highlight),var(--z-shadow-sm)]'
                : 'text-[var(--z-text-secondary)] hover:text-[var(--z-text)]'
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span className="ml-1.5 font-mono-tabular text-xs opacity-65">{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// --- STATUS INDICATOR ---
export function StatusText({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'positive' | 'warning' | 'accent';
  children: React.ReactNode;
}) {
  const styles: Record<string, { color: string; Icon: React.ComponentType<{ className?: string }> }> = {
    neutral: { color: 'text-[var(--z-text-secondary)]', Icon: Info },
    positive: { color: 'text-emerald-600 dark:text-emerald-400', Icon: CheckCircle2 },
    warning: { color: 'text-amber-600 dark:text-amber-400', Icon: Clock },
    accent: { color: 'text-[#C1121F] dark:text-[#FF7A82]', Icon: AlertCircle },
  };
  const { color, Icon } = styles[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap ${color}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

// --- AVATAR ---
export function Avatar({
  src,
  name,
  size = 'md',
  zoom = false,
  className = '',
}: {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  zoom?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const sizes: Record<string, string> = {
    xs: 'w-7 h-7 text-[11px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-16 h-16 text-lg',
  };
  const initials = name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (src && !failed) {
    return (
      <div
        className={`${sizes[size]} rounded-full overflow-hidden bg-[var(--z-surface-elevated)] ring-1 ring-[var(--z-border-strong)] shrink-0 ${className}`}
      >
        <img
          src={src}
          alt={`${name} avatar`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover object-top ${zoom ? 'scale-[1.32]' : ''}`}
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`${name} avatar`}
      className={`${sizes[size]} rounded-full bg-[var(--z-surface-elevated)] ring-1 ring-[var(--z-border-strong)] text-[var(--z-text)] font-display font-semibold flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {initials || 'Z'}
    </div>
  );
}

// --- EMPTY STATE ---
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-[24px] z-material-card">
      <div className="w-12 h-12 rounded-[16px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text-secondary)] mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[var(--z-text)]">{title}</h3>
      <p className="text-sm text-[var(--z-text-secondary)] max-w-md mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// --- SKELETON ---
export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[12px] bg-[var(--z-surface-elevated)] ${className}`}
    />
  );
}

// --- DIALOG MODAL (Frosted floating surface) ---
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/62 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zenyth-dialog-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} rounded-[24px] z-material-floating overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-[var(--z-border)]">
          <div>
            <h2
              id="zenyth-dialog-title"
              className="text-lg font-semibold text-[var(--z-text)] tracking-tight"
            >
              {title}
            </h2>
            {description && (
              <p className="text-[13px] text-[var(--z-text-secondary)] mt-1 leading-relaxed">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] hover:bg-[var(--z-surface-elevated)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// --- SENSITIVE ADMINISTRATIVE ACTION CONFIRMATION DIALOG ---
export function ConfirmSensitiveDialog({
  open,
  onClose,
  title,
  affectedMember,
  intendedAction,
  consequence,
  confirmLabel = 'Confirm Action',
  danger = false,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  affectedMember: string;
  intendedAction: string;
  consequence: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setReason('');
      setError(null);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateSensitiveActionReason(reason);
    if (!check.valid) {
      setError(check.error ?? 'Reason is required.');
      return;
    }
    onConfirm(reason);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description="Sensitive administrative actions require explicit review and an audit reason."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-[16px] bg-[var(--z-surface-elevated)] p-4 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--z-text-muted)]">Affected Record</span>
            <span className="font-medium text-[var(--z-text)]">{affectedMember}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--z-text-muted)]">Intended Action</span>
            <span className="font-medium text-[var(--z-text)]">{intendedAction}</span>
          </div>
          <div className="pt-2.5 border-t border-[var(--z-border)] flex items-start gap-2.5 text-[var(--z-text-secondary)]">
            <ShieldAlert className="w-4 h-4 text-[#C1121F] shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-relaxed">{consequence}</span>
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="sensitive-action-reason" hint="Required for Audit Log">
            Administrative Reason
          </FieldLabel>
          <Textarea
            id="sensitive-action-reason"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Document the verification reference or justification for this change..."
          />
          {error && (
            <p role="alert" className="text-[13px] text-[#C1121F] dark:text-[#FF7A82] mt-1.5 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant={danger ? 'primary' : 'primary'} pill>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

// --- TOAST VIEWPORT ---
export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start justify-between gap-3 rounded-[18px] px-4.5 py-3.5 z-material-floating"
        >
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[var(--z-text)]">{toast.title}</p>
            {toast.description && (
              <p className="text-xs text-[var(--z-text-secondary)] mt-0.5 leading-relaxed">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-[var(--z-text-muted)] hover:text-[var(--z-text)] p-1 rounded-full cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

// --- PAGE HEADER (Confident 32–40px editorial scale) ---
export function PageHeader({
  title,
  subtitle,
  action,
  displayFont = true,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  displayFont?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <div className="min-w-0">
        <h1
          className={`${
            displayFont ? 'font-display' : ''
          } text-[30px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-[1.12] text-[var(--z-text)] text-balance`}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-[15px] text-[var(--z-text-secondary)] mt-2 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex items-center gap-2.5 shrink-0">{action}</div>}
    </div>
  );
}
