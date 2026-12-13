import { useState, type FormEvent } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { SignInChoice } from '../features/auth/SignInChoice';
import { Heart, Search, ShoppingCart, User } from 'lucide-react';
import { useCart } from '../features/cart/CartContext';
import { useAuth } from '../features/auth/AuthContext';
import { AiAssistant } from '../features/ai/AiAssistant';
import { Button, buttonVariants } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { cn } from '../lib/utils';

// Compact storefront topbar: utilitarian, left-aligned, no hero nav.
export const CustomerLayout = () => {
  const { itemCount } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const [navSearch, setNavSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const showSignIn = location.pathname === '/login';
  if (showSignIn && isAuthenticated) return <Navigate to="/account" replace />;

  const handleNavSearch = (e: FormEvent) => {
    e.preventDefault();
    if (navSearch.trim()) {
      navigate(`/search?q=${encodeURIComponent(navSearch.trim())}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-12 w-full max-w-6xl items-center gap-3 px-3 md:px-4">
          <Link to="/" className="shrink-0 text-sm font-semibold tracking-tight">
            Commerce
          </Link>

          <form
            onSubmit={handleNavSearch}
            className="relative min-w-0 max-w-md flex-1"
            role="search"
          >
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              aria-label="Search products"
              placeholder="Search products, brands, categories"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              className="pl-8"
            />
          </form>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {isAuthenticated && (
              <>
                <Link to="/orders" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
                  Orders
                </Link>
                <Link
                  to="/returns"
                  className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
                >
                  Returns
                </Link>
              </>
            )}
            <Link to="/wishlist" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
              <Heart aria-hidden />
              <span className="max-sm:sr-only">Wishlist</span>
            </Link>
            <Link to="/cart" className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}>
              <ShoppingCart aria-hidden />
              <span className="max-sm:sr-only">Cart</span>
              {itemCount > 0 && <Badge variant="default">{itemCount}</Badge>}
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/account"
                  className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'max-w-40')}
                >
                  <User aria-hidden />
                  <span className="truncate">{user?.email}</span>
                </Link>
                {user?.role === 'MERCHANT' && (
                  <Link
                    to="/merchant"
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                  >
                    Merchant Portal
                  </Link>
                )}
                {user?.role === 'ADMINISTRATOR' && (
                  <Link
                    to="/admin"
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                  >
                    Admin Console
                  </Link>
                )}
                <Button variant="ghost" size="sm" onClick={() => logout()}>
                  Log out
                </Button>
              </>
            ) : (
              <SignInChoice key={location.key} defaultOpen={showSignIn} />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <AiAssistant />
    </div>
  );
};
