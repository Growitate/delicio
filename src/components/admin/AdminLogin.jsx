import { useState } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck, KeyRound, ArrowRight, Sparkles } from 'lucide-react';
import dellicioLogo from '../../assets/dellicio-logo.webp';
import { ADMIN_CREDENTIALS } from '../../config/adminConfig';

export function AdminLogin({ onSuccess }) {
  // Pre-filled (autofill) password ready for one-click sign-in
  const [password, setPassword] = useState(ADMIN_CREDENTIALS.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleAutofill = () => {
    setPassword(ADMIN_CREDENTIALS.password);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === ADMIN_CREDENTIALS.password) {
      setError('');
      onSuccess();
      return;
    }
    setError('Invalid admin password. Click Refill or verify your password.');
  };

  return (
    <div className="min-h-[100dvh] bg-cream relative overflow-hidden flex items-center justify-center px-3.5 sm:px-4 py-6 sm:py-10 pb-safe-lg">
      {/* Subtle warm Dellicio ambient blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-gold/25 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-amber/15 blur-2xl"
      />

      <div className="relative z-10 w-full max-w-md bg-white rounded-[28px] border border-peach shadow-float overflow-hidden">
        {/* Top roasted espresso brand header */}
        <div className="bg-brown-deep px-5 sm:px-7 py-5 sm:py-7 text-center relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full bg-gold/15"
          />
          <img
            src={dellicioLogo}
            alt="Dellicio"
            className="h-12 w-auto mx-auto object-contain drop-shadow"
          />
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold text-[11px] font-bold uppercase tracking-[0.09em]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Private Admin Portal</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl text-cream mt-3">
            Dellicio Control Panel
          </h1>
          <p className="text-xs text-cream/70 mt-1">
            Kairali Delights · Products, Inventory &amp; Orders
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} autoComplete="on" className="p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2 rounded-[14px] bg-cream border border-peach px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs text-brown">
              <Sparkles className="w-4 h-4 text-amber-dark shrink-0" />
              <span className="font-semibold">Autofill password enabled</span>
            </div>
            <button
              type="button"
              onClick={handleAutofill}
              className="text-[11px] font-bold uppercase tracking-[0.06em] text-amber-dark hover:text-brown underline underline-offset-2"
            >
              Refill
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="dellicio-admin-password"
                className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80"
              >
                Password
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-leaf">
                <KeyRound className="w-3 h-3" />
                Pre-filled
              </span>
            </div>
            <div className="relative">
              <input
                id="dellicio-admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full min-h-[46px] pl-4 pr-12 rounded-input bg-cream/70 border border-peach text-sm text-ink font-mono focus:bg-white focus:border-amber focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full hover:bg-peach/60 text-brown/75 inline-flex items-center justify-center transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-input bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-chilli"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[50px] px-6 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-[15px] inline-flex items-center justify-center gap-2 shadow-card transition-colors"
          >
            <Lock className="w-4 h-4" />
            <span>Sign In to Admin Panel</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[11px] text-center text-ink/55 pt-1">
            Restricted administrative workspace · Indexed crawlers blocked
          </p>
        </form>
      </div>
    </div>
  );
}
