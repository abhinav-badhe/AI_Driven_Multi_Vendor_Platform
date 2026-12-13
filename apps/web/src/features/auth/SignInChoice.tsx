import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ShoppingBag, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';

const choices = [
  { label: 'User', path: '/user-sign-in', icon: ShoppingBag },
  { label: 'Merchant', path: '/merchant-sign-in', icon: Store },
];

export function SignInChoice({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: Event) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);

  return (
    <div className="relative z-10" ref={container}>
      <Button
        ref={trigger}
        size="sm"
        type="button"
        aria-expanded={open}
        aria-controls={open ? 'sign-in-options' : undefined}
        onClick={() => setOpen(!open)}
      >
        Sign in
        <ChevronDown aria-hidden className={open ? 'rotate-180' : ''} />
      </Button>
      {open && (
        <nav
          id="sign-in-options"
          aria-label="Sign in as"
          className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-border bg-background p-1 shadow-lg"
        >
          {choices.map(({ label, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted focus-visible:bg-muted focus-visible:outline-ring"
            >
              <Icon aria-hidden className="size-4 text-emerald-700" />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
