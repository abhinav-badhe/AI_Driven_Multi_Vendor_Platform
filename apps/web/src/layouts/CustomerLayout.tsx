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
import { Brand } from '../components/layout/Brand';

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
        <div className="mx-auto flex min-h-14 w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-2 px-3 py-2 max-[360px]:px-2 md:gap-x-4 md:px-4">
          <Link to="/" aria-label="VendorSphere" className="shrink-0 rounded-full">
            <Brand />
          </Link>

          <form
            onSubmit={handleNavSearch}
            className={cn(
              'relative order-last w-full min-w-0',
              isAuthenticated
                ? 'xl:order-none xl:max-w-md xl:flex-1'
                : 'md:order-none md:max-w-md md:flex-1',
            )}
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

          <div className="ml-auto flex flex-wrap items-center justify-end gap-1 sm:gap-1.5">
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
            <Link
              to="/wishlist"
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'max-sm:px-1.5')}
            >
              <Heart aria-hidden />
              <span className="max-sm:sr-only">Wishlist</span>
            </Link>
            <Link
              to="/cart"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'max-sm:px-1.5')}
            >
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
                  <span className="truncate max-lg:sr-only">{user?.email}</span>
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
