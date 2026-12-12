import { ArrowLeft, ArrowUpRight, ShoppingBag, Store } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const choices = [
  {
    label: 'User',
    path: '/user-sign-in',
    icon: ShoppingBag,
    hint: 'Shop, track orders and manage returns.',
  },
  {
    label: 'Merchant',
    path: '/merchant-sign-in',
    icon: Store,
    hint: 'Manage products, orders and payouts.',
  },
];

export function SignInChoice() {
  const { user, isLoading } = useAuth();
  if (isLoading)
    return (
      <p role="status" className="p-6">
        Checking your session…
      </p>
    );
  if (user) return <Navigate to="/account" replace />;
  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50 to-white px-5 py-14">
      <div className="mx-auto max-w-lg">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-emerald-900">
          <ArrowLeft size={16} /> Back to store
        </Link>
        <p className="mt-14 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
          Commerce
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 mb-7 text-muted-foreground">Choose your account type to continue.</p>
        <div className="grid gap-4">
          {choices.map(({ label, path, icon: Icon, hint }) => (
            <Link
              key={path}
              to={path}
              className="group flex items-center gap-4 rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm transition hover:border-emerald-600 hover:shadow-md focus-visible:outline-emerald-700"
            >
              <span className="rounded-xl bg-emerald-50 p-3 text-emerald-800 group-hover:bg-emerald-900 group-hover:text-white">
                <Icon aria-hidden />
              </span>
              <span className="flex-1">
                <strong className="text-lg font-semibold">{label}</strong>
                <span className="block text-sm text-muted-foreground">{hint}</span>
              </span>
              <ArrowUpRight className="size-5 text-emerald-800" aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
