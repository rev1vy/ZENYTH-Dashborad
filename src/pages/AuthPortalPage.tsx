import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  KeyRound,
  Link2,
  Moon,
  ShieldCheck,
  Sun,
  UserPlus,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { AuthScreenMode } from '../types/zenyth';
import { Button, FieldLabel, Input, StatusText, Surface } from '../components/ui/Primitives';

const ONBOARDING_STEPS = [
  'Account creation',
  'Connect Discord',
  'Connect Roblox',
  'Membership verification',
  'Enter Zenyth',
] as const;

export function AuthPortalPage() {
  const { authMode, openAuth, closeAuth, theme, toggleTheme, pushToast } = usePlatform();
  const mode: AuthScreenMode = authMode ?? 'sign-in';

  // Sign-in form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Registration & Onboarding wizard state
  const [step, setStep] = useState(0);
  const [regHandle, setRegHandle] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [discordLinked, setDiscordLinked] = useState(false);
  const [robloxLinked, setRobloxLinked] = useState(false);

  // Recovery state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setFormError('Enter your Zenyth handle or email and password to continue in demo mode.');
      return;
    }
    setFormError(null);
    pushToast('Entered Zenyth (Demo Session)', 'Signed into frontend preview environment.');
    closeAuth();
  };

  const handleRegisterStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regHandle.trim() || !regEmail.trim() || !regEmail.includes('@')) {
      setFormError('Please provide a valid display handle and email address.');
      return;
    }
    setFormError(null);
    setStep(1);
    openAuth('onboarding');
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryEmail.trim() || !recoveryEmail.includes('@')) {
      setFormError('Enter the email address associated with your Zenyth account.');
      return;
    }
    setFormError(null);
    setRecoverySent(true);
  };

  const enterPlatform = () => {
    pushToast('Welcome to Zenyth (Demo Mode)', 'Inspecting member workspace with demo fixtures.');
    closeAuth();
  };

  const stateLinks: { id: AuthScreenMode; label: string }[] = [
    { id: 'sign-in', label: 'Sign In' },
    { id: 'register', label: 'Register' },
    { id: 'onboarding', label: 'Onboarding Flow' },
    { id: 'pending-approval', label: 'Pending Approval' },
    { id: 'verified', label: 'Verified State' },
    { id: 'error', label: 'Error State' },
    { id: 'recovery', label: 'Recovery' },
    { id: 'public-gateway', label: 'Public Site Hook' },
  ];

  return (
    <div className="zenyth-app min-h-screen flex flex-col">
      {/* Clean Minimal Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={closeAuth}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-[10px] bg-[#141415] border border-[#303034] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" aria-hidden="true">
              <path
                d="M4 5.5H15.5L5 14.5H16"
                stroke="#EDEAE2"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="15.5" cy="5.5" r="1.6" fill="#C1121F" />
            </svg>
          </span>
          <span className="font-display font-semibold tracking-[0.14em] text-sm text-[var(--z-text)]">
            ZENYTH
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="w-9 h-9 rounded-[11px] bg-[var(--z-surface)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <Button variant="secondary" size="sm" onClick={closeAuth}>
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Demo Workspace
          </Button>
        </div>
      </header>

      {/* Main Auth Body */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-xl space-y-6">
          {/* Development State Inspector Strip */}
          <div className="rounded-[16px] bg-[var(--z-surface)] border border-[var(--z-border)] p-3">
            <div className="flex items-center justify-between gap-2 mb-2 px-1">
              <span className="text-[11px] font-medium text-[var(--z-text-muted)]">
                Authentication Frontend Inspector (Development Demo Mode)
              </span>
              <span className="text-[11px] text-[var(--z-text-muted)]">
                No real OAuth simulated
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {stateLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    openAuth(item.id);
                  }}
                  className={`px-2.5 py-1.5 rounded-[9px] text-xs font-medium transition-colors cursor-pointer ${
                    mode === item.id
                      ? 'bg-[var(--z-surface-elevated)] text-[var(--z-text)] border border-[var(--z-border)]'
                      : 'text-[var(--z-text-muted)] hover:text-[var(--z-text)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* PUBLIC WEBSITE HANDOFF PREVIEW */}
          {mode === 'public-gateway' && (
            <Surface feature padding="lg" className="space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#C1121F]">
                  Public Landing Page Integration Boundary
                </p>
                <h1 className="font-display text-2xl font-semibold text-[var(--z-text)]">
                  Seamless Public Website → Member Platform Handoff
                </h1>
                <p className="text-sm text-[var(--z-text-muted)] leading-relaxed">
                  All member-platform CSS tokens are isolated under <code className="font-mono-tabular text-xs">.zenyth-app</code> so the existing public cinematic landing page (hero, pendulum, academy, combat ranking, Robux reveal, community, founder, and hidden navbar) remains untouched.
                </p>
              </div>
              <div className="rounded-[16px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[var(--z-text)]">
                    Landing Page Action Connectors
                  </p>
                  <p className="text-xs text-[var(--z-text-muted)] mt-0.5">
                    Route existing landing-page Login & Sign Up buttons directly to these views.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" pill onClick={() => openAuth('sign-in')}>
                    Sign In
                  </Button>
                  <Button variant="primary" pill onClick={() => openAuth('register')}>
                    Join Zenyth
                  </Button>
                </div>
              </div>
            </Surface>
          )}

          {/* SIGN IN */}
          {mode === 'sign-in' && (
            <Surface feature padding="lg" className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--z-text)]">
                  Sign in to Zenyth
                </h1>
                <p className="text-sm text-[var(--z-text-muted)] mt-1">
                  Access your member credential, combat ladder, Academy schedule, and rewards ledger.
                </p>
              </div>

              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div>
                  <FieldLabel htmlFor="signin-id">Email or Zenyth Handle</FieldLabel>
                  <Input
                    id="signin-id"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="rev or rev@zenyth.gg"
                    autoComplete="username"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="signin-pw" className="text-xs font-medium text-[var(--z-text)]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setFormError(null);
                        openAuth('recovery');
                      }}
                      className="text-xs text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
                    >
                      Recover account
                    </button>
                  </div>
                  <Input
                    id="signin-pw"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#C1121F] dark:text-[#FF6B74] flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formError}</span>
                  </p>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                  <Button type="submit" variant="primary" pill className="flex-1">
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="secondary" pill onClick={enterPlatform}>
                    Continue in Demo Mode
                  </Button>
                </div>
              </form>

              <div className="pt-4 border-t border-[var(--z-border)] flex items-center justify-between text-xs text-[var(--z-text-muted)]">
                <span>New to the Zenyth member platform?</span>
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    openAuth('register');
                  }}
                  className="font-semibold text-[var(--z-text)] hover:text-[#C1121F] cursor-pointer"
                >
                  Create an account →
                </button>
              </div>
            </Surface>
          )}

          {/* REGISTER */}
          {mode === 'register' && (
            <Surface feature padding="lg" className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--z-text)]">
                  Create your Zenyth account
                </h1>
                <p className="text-sm text-[var(--z-text-muted)] mt-1">
                  Start your member profile. Next, you will link Discord and Roblox for membership verification.
                </p>
              </div>

              <form onSubmit={handleRegisterStart} className="space-y-4">
                <div>
                  <FieldLabel htmlFor="reg-handle">Preferred Display Handle</FieldLabel>
                  <Input
                    id="reg-handle"
                    value={regHandle}
                    onChange={(e) => setRegHandle(e.target.value)}
                    placeholder="e.g. rev"
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="reg-email">Email Address</FieldLabel>
                  <Input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@domain.com"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#C1121F] dark:text-[#FF6B74] flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formError}</span>
                  </p>
                )}

                <Button type="submit" variant="primary" pill className="w-full">
                  <UserPlus className="w-4 h-4" />
                  Continue to Account Linking
                </Button>
              </form>

              <div className="pt-4 border-t border-[var(--z-border)] flex items-center justify-between text-xs text-[var(--z-text-muted)]">
                <span>Already have a verified credential?</span>
                <button
                  type="button"
                  onClick={() => openAuth('sign-in')}
                  className="font-semibold text-[var(--z-text)] hover:text-[#C1121F] cursor-pointer"
                >
                  Sign in →
                </button>
              </div>
            </Surface>
          )}

          {/* 5-STEP ONBOARDING & ACCOUNT LINKING */}
          {mode === 'onboarding' && (
            <Surface feature padding="lg" className="space-y-6">
              <div>
                <p className="text-xs font-medium text-[var(--z-text-muted)]">
                  Step {step + 1} of {ONBOARDING_STEPS.length} · {ONBOARDING_STEPS[step]}
                </p>
                <h1 className="font-display text-2xl font-semibold text-[var(--z-text)] mt-1">
                  Member Onboarding & Identity Linking
                </h1>
              </div>

              {/* Clean Horizontal Stepper */}
              <div className="grid grid-cols-5 gap-1.5">
                {ONBOARDING_STEPS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setStep(idx)}
                    aria-label={`Step ${idx + 1}: ${label}`}
                    className="group text-left cursor-pointer"
                  >
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        idx <= step ? 'bg-[#C1121F]' : 'bg-[var(--z-border)]'
                      }`}
                    />
                    <span className="hidden sm:block text-[10px] text-[var(--z-text-muted)] mt-1.5 truncate">
                      {label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Step Content */}
              {step === 0 && (
                <div className="space-y-4">
                  <p className="text-sm text-[var(--z-text-muted)]">
                    Account creation initializes your Zenyth profile before connecting external identities.
                  </p>
                  <div className="rounded-[14px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[var(--z-text)]">
                        {regHandle.trim() || 'rev (Demo Preview Handle)'}
                      </p>
                      <p className="text-xs text-[var(--z-text-muted)] mt-0.5">
                        {regEmail.trim() || 'demo.member@zenyth.preview'}
                      </p>
                    </div>
                    <StatusText tone="positive">Draft Ready</StatusText>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <p className="text-sm text-[var(--z-text-muted)] leading-relaxed">
                    Linking Discord synchronizes community roles, announcements, and recruitment status with the existing Zenyth bot.
                  </p>
                  <div className="rounded-[16px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--z-text)]">Discord Identity</p>
                      <p className="text-xs text-[var(--z-text-muted)]">
                        {discordLinked
                          ? 'Preview state: rev.zn (Demo Fixture — real OAuth connects in backend phase)'
                          : 'Not yet connected · Requires backend OAuth client in production'}
                      </p>
                    </div>
                    <Button
                      variant={discordLinked ? 'outline' : 'primary'}
                      pill
                      onClick={() => setDiscordLinked((v) => !v)}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      {discordLinked ? 'Disconnect Demo' : 'Preview Discord Link'}
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <p className="text-sm text-[var(--z-text-muted)] leading-relaxed">
                    Linking Roblox associates your competitive match identity and Rank Tester logs with your Zenyth UID.
                  </p>
                  <div className="rounded-[16px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--z-text)]">Roblox Identity</p>
                      <p className="text-xs text-[var(--z-text-muted)]">
                        {robloxLinked
                          ? 'Preview state: @rev_znth (Demo Fixture — verification via backend service)'
                          : 'Not yet connected · Production verification rules come from existing backend'}
                      </p>
                    </div>
                    <Button
                      variant={robloxLinked ? 'outline' : 'primary'}
                      pill
                      onClick={() => setRobloxLinked((v) => !v)}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      {robloxLinked ? 'Disconnect Demo' : 'Preview Roblox Link'}
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <p className="text-sm text-[var(--z-text-muted)] leading-relaxed">
                    Review your linked connection preview before submitting for Zenyth membership verification.
                  </p>
                  <div className="divide-y divide-[var(--z-border)] rounded-[14px] border border-[var(--z-border)] bg-[var(--z-surface-elevated)]/60">
                    <div className="px-4 py-3 flex items-center justify-between text-xs">
                      <span className="text-[var(--z-text-muted)]">Discord Connection</span>
                      <StatusText tone={discordLinked ? 'positive' : 'warning'}>
                        {discordLinked ? 'Linked (Demo)' : 'Pending Connection'}
                      </StatusText>
                    </div>
                    <div className="px-4 py-3 flex items-center justify-between text-xs">
                      <span className="text-[var(--z-text-muted)]">Roblox Connection</span>
                      <StatusText tone={robloxLinked ? 'positive' : 'warning'}>
                        {robloxLinked ? 'Linked (Demo)' : 'Pending Connection'}
                      </StatusText>
                    </div>
                    <div className="px-4 py-3 flex items-center justify-between text-xs">
                      <span className="text-[var(--z-text-muted)]">Backend Verification Rule</span>
                      <span className="text-[var(--z-text)] font-medium">
                        Evaluated by Recruitment API
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4 text-center py-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/12 text-emerald-500 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[var(--z-text)]">
                    Ready to enter Zenyth
                  </h2>
                  <p className="text-sm text-[var(--z-text-muted)] max-w-md mx-auto">
                    You have walked through the full conceptual onboarding flow. Enter the member workspace to inspect the live frontend modules.
                  </p>
                  <Button variant="primary" pill onClick={enterPlatform}>
                    Enter Zenyth
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-[var(--z-border)]">
                <Button
                  variant="ghost"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                >
                  Back
                </Button>
                {step < ONBOARDING_STEPS.length - 1 && (
                  <Button
                    variant="primary"
                    pill
                    onClick={() => setStep((s) => Math.min(ONBOARDING_STEPS.length - 1, s + 1))}
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </Surface>
          )}

          {/* PENDING APPROVAL STATE */}
          {mode === 'pending-approval' && (
            <Surface feature padding="lg" className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/12 text-amber-500 flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-[var(--z-text)]">
                Membership verification pending
              </h1>
              <p className="text-sm text-[var(--z-text-muted)] max-w-md mx-auto leading-relaxed">
                Your Discord and Roblox connection request has been recorded. Recruitment staff will review your standing and notify you via Discord once approved.
              </p>
              <div className="pt-2 flex items-center justify-center gap-2.5">
                <Button variant="secondary" pill onClick={() => openAuth('onboarding')}>
                  Inspect Linked Accounts
                </Button>
                <Button variant="primary" pill onClick={enterPlatform}>
                  Preview Member Workspace
                </Button>
              </div>
            </Surface>
          )}

          {/* VERIFICATION SUCCESS STATE */}
          {mode === 'verified' && (
            <Surface feature padding="lg" className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/12 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-[var(--z-text)]">
                Credential verified
              </h1>
              <p className="text-sm text-[var(--z-text-muted)] max-w-md mx-auto leading-relaxed">
                Your Zenyth digital member card has been issued and synchronized with your community profile.
              </p>
              <div className="pt-2">
                <Button variant="primary" pill onClick={enterPlatform}>
                  Enter Zenyth
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </Surface>
          )}

          {/* AUTHENTICATION ERROR STATE */}
          {mode === 'error' && (
            <Surface feature padding="lg" className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-[#C1121F]/12 text-[#C1121F] flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-semibold text-[var(--z-text)]">
                    Identity verification could not be completed
                  </h1>
                  <p className="text-sm text-[var(--z-text-muted)] mt-1 leading-relaxed">
                    The linked Discord or Roblox account did not match an active intake record, or the verification session expired. No changes were saved.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 pt-2">
                <Button variant="primary" pill onClick={() => openAuth('sign-in')}>
                  Try Signing In Again
                </Button>
                <Button variant="outline" pill onClick={() => openAuth('recovery')}>
                  Account Recovery
                </Button>
              </div>
            </Surface>
          )}

          {/* ACCOUNT RECOVERY */}
          {mode === 'recovery' && (
            <Surface feature padding="lg" className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text-muted)] shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-semibold text-[var(--z-text)]">
                    Account recovery
                  </h1>
                  <p className="text-sm text-[var(--z-text-muted)] mt-0.5">
                    Request a recovery link if enabled by Zenyth’s eventual authentication provider.
                  </p>
                </div>
              </div>

              {recoverySent ? (
                <div className="rounded-[14px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-4 space-y-2">
                  <StatusText tone="positive">Recovery preview dispatched</StatusText>
                  <p className="text-xs text-[var(--z-text-muted)] leading-relaxed">
                    In production, recovery instructions will be delivered to <span className="text-[var(--z-text)] font-medium">{recoveryEmail}</span> if an eligible account exists.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setRecoverySent(false);
                      openAuth('sign-in');
                    }}
                  >
                    Back to Sign In
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleRecoverySubmit} className="space-y-4">
                  <div>
                    <FieldLabel htmlFor="recovery-email">Account Email</FieldLabel>
                    <Input
                      id="recovery-email"
                      type="email"
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      placeholder="you@domain.com"
                    />
                  </div>
                  {formError && (
                    <p role="alert" className="text-xs text-[#C1121F] dark:text-[#FF6B74]">
                      {formError}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <Button type="button" variant="ghost" onClick={() => openAuth('sign-in')}>
                      Back
                    </Button>
                    <Button type="submit" variant="primary" pill>
                      Send Recovery Link
                    </Button>
                  </div>
                </form>
              )}
            </Surface>
          )}
        </div>
      </main>
    </div>
  );
}
