import {
  Lock,
  ShieldAlert,
  FolderTree,
  TicketPercent,
  Image,
  SlidersHorizontal,
  BarChart3,
  Truck,
  BadgePercent,
  Users,
} from 'lucide-react';

const ICON_MAP = {
  FolderTree,
  TicketPercent,
  Image,
  SlidersHorizontal,
  BarChart3,
  Truck,
  BadgePercent,
  Users,
};

export function LockedModuleView({ module }) {
  if (!module) return null;
  const Icon = ICON_MAP[module.icon] || Lock;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-[24px] bg-white border border-peach p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-peach/80 text-brown flex items-center justify-center shrink-0 relative">
            <Icon className="w-6 h-6 opacity-70" />
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-brown text-gold flex items-center justify-center shadow">
              <Lock className="w-3 h-3" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-brown">
                {module.label}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brown text-gold text-[10px] font-bold uppercase tracking-[0.09em]">
                <Lock className="w-3 h-3" />
                Locked
              </span>
            </div>
            <p className="text-sm text-ink/70 mt-1 max-w-2xl">{module.tagline}</p>
          </div>
        </div>
      </div>

      {/* Non-interactive Blurred Preview + Centered Lock Shield */}
      <div className="relative rounded-[26px] bg-white border border-peach shadow-card overflow-hidden min-h-[420px] sm:min-h-[380px]">
        {/* Blurred, strictly disabled mockup content */}
        <div
          aria-hidden="true"
          className="p-6 sm:p-8 space-y-5 pointer-events-none select-none opacity-40 blur-[2.5px]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-9 w-56 rounded-full bg-peach/70" />
            <div className="h-10 w-36 rounded-full bg-amber/30" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-[18px] bg-cream border border-peach p-4">
              <div className="h-3 w-20 bg-brown/20 rounded" />
              <div className="h-7 w-28 bg-brown/30 rounded mt-3" />
            </div>
            <div className="rounded-[18px] bg-cream border border-peach p-4">
              <div className="h-3 w-24 bg-brown/20 rounded" />
              <div className="h-7 w-24 bg-amber/35 rounded mt-3" />
            </div>
            <div className="rounded-[18px] bg-cream border border-peach p-4">
              <div className="h-3 w-20 bg-brown/20 rounded" />
              <div className="h-7 w-32 bg-leaf/25 rounded mt-3" />
            </div>
          </div>

          <div className="rounded-[20px] border border-peach divide-y divide-peach">
            {(module.previewRows || []).map((row, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display font-bold text-sm text-brown">{row.title}</p>
                  <p className="text-xs text-ink/60 mt-0.5">{row.meta}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-cream border border-peach text-[11px] font-bold text-brown/70">
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Centered Lock Overlay */}
        <div className="absolute inset-0 bg-cream/60 backdrop-blur-[1.5px] flex items-center justify-center p-4 sm:p-5">
          <div className="max-w-md w-full bg-white rounded-[24px] border-2 border-gold/60 shadow-float p-5 sm:p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-brown text-gold mx-auto flex items-center justify-center shadow-card">
              <Lock className="w-7 h-7" />
            </div>
            <span className="inline-flex items-center gap-1.5 mt-4 px-3 py-1 rounded-full bg-peach text-brown text-[11px] font-bold uppercase tracking-[0.08em]">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-dark" />
              Feature Locked
            </span>
            <h3 className="font-display font-extrabold text-xl text-brown mt-3">
              {module.label} is Locked
            </h3>
            <p className="text-sm text-ink/75 mt-2 leading-relaxed">
              This module is locked and disabled on the current Dellicio admin tier. Products,
              Inventory (In Stock / Out of Stock), and Order Management remain fully active.
            </p>
            <button
              type="button"
              disabled
              className="mt-5 w-full min-h-[44px] px-5 rounded-full bg-brown/15 text-brown/60 font-display font-bold text-xs uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 cursor-not-allowed"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Locked · Upgrade / Contact Developer to Unlock</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
