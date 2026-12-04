import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";

const NAV_LINKS = [
  { label: "Home", to: "/" as const },
  { label: "Shop", to: "/shop" as const },
  { label: "New Arrivals", to: "/new-arrivals" as const },
  { label: "Collections", to: "/collections" as const },
  { label: "About", to: "/about" as const },
];

export function Header() {
  const { totalCount, setIsOpen } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setIsSignedIn(Boolean(data.user));
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session?.user));
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate({ to: "/shop", search: { q: q || undefined, collection: undefined } });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="editorial-container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center text-foreground md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-[0.22em] text-foreground uppercase"
          >
            {BRAND.name}
          </Link>
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground [&.active]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-5">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center text-foreground transition-opacity hover:opacity-60"
            aria-label="Search catalog"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <Link
            to={isSignedIn ? "/admin" : "/auth"}
            className="hidden h-9 items-center gap-1.5 text-xs tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-foreground sm:inline-flex"
            aria-label={isSignedIn ? "Admin Dashboard" : "Admin Sign In"}
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {isSignedIn && <span>Admin</span>}
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative inline-flex h-9 items-center gap-1.5 px-1 text-foreground transition-opacity hover:opacity-60"
            aria-label={`Shopping bag with ${totalCount} items`}
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            <span className="text-xs font-medium tabular-nums">{totalCount}</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border bg-background">
          <form
            onSubmit={handleSearchSubmit}
            className="editorial-container flex items-center gap-3 py-4"
          >
            <Search className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search t-shirts, hoodies, trousers..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              className="border border-foreground bg-foreground px-4 py-1.5 text-xs font-medium tracking-[0.15em] text-background uppercase transition-opacity hover:opacity-85"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1 text-muted-foreground hover:text-foreground"
              aria-label="Close search"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <nav aria-label="Mobile navigation" className="editorial-container flex flex-col py-6">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="border-b border-border py-3.5 text-sm font-medium tracking-[0.16em] text-foreground uppercase"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="border-b border-border py-3.5 text-sm font-medium tracking-[0.16em] text-foreground uppercase"
            >
              Shopping Bag ({totalCount})
            </Link>
            <Link
              to={isSignedIn ? "/admin" : "/auth"}
              onClick={() => setMobileOpen(false)}
              className="py-3.5 text-xs tracking-[0.16em] text-muted-foreground uppercase"
            >
              {isSignedIn ? "Admin Dashboard" : "Admin Sign In"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}