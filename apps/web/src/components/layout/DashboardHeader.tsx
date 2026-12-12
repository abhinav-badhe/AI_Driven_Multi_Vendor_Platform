import { ArrowUpRight, LayoutGrid, Store } from 'lucide-react';
import { Link } from 'react-router-dom';

type Action = { to: string; label: string };
export function DashboardHeader({
  merchant,
  title,
  subtitle,
  actions,
}: {
  merchant?: boolean;
  title: string;
  subtitle: string;
  actions: Action[];
}) {
  const Icon = merchant ? Store : LayoutGrid;
  return (
    <header className="relative isolate flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-emerald-950 to-emerald-800 p-6 text-white sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-44 -z-10 size-96 rounded-full border-[48px] border-white/5 ring-1 ring-white/10"
      />
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
          <Icon size={16} />
          {merchant ? 'Seller hub' : 'Administration'}
        </p>
        <h1 className="mt-4 break-words text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 break-all text-sm text-emerald-50/80">{subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-3 py-2 text-sm font-medium last:bg-white last:text-emerald-950 hover:underline"
          >
            {label}
            <ArrowUpRight size={15} />
          </Link>
        ))}
      </div>
    </header>
  );
}
