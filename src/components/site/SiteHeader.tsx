import { Link } from "@tanstack/react-router";
import { Menu, UserRound, X, ShoppingBag } from "lucide-react";
import { useState } from "react";

import { useAuthSession } from "@/lib/use-auth-session";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { orderingEnabled } from "@/lib/site-config";

const nav = [
  { to: "/", label: "Home" },
  { to: "/compounds", label: "Research Compounds" },
  { to: "/quality-testing", label: "Quality & Testing" },
  { to: "/coa", label: "COAs" },
  { to: "/resources", label: "Research Resources" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { session, ready } = useAuthSession();
  const cart = useCart();
  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const accountLink = ready && session ? "/researcher-account" : "/researcher-login";
  const accountLabel = ready && session ? "My Account" : "Researcher Login";

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 surface-deep backdrop-blur">
      <div className="h-1 bg-primary" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-8">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="leading-none">
            <span className="wordmark block text-xl text-foreground md:text-2xl">Tribe</span>
            <span className="eyebrow block text-[0.7rem] text-primary">Peptide Research</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-6 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              activeProps={{ className: "text-primary" }}
              inactiveProps={{ className: "text-muted-foreground" }}
              className="text-sm transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to={accountLink}
            className="inline-flex items-center gap-2 rounded-sm border border-primary/50 px-4 py-2 text-xs font-semibold tracking-wide text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <UserRound className="h-4 w-4" />
            {accountLabel}
          </Link>
        </nav>

        {orderingEnabled ? (
          <Button asChild variant="ghost" size="icon" className="ml-auto shrink-0 lg:ml-0" title={`Order selection (${cartCount})`}>
            <Link to="/cart" aria-label={`Order selection (${cartCount})`}><ShoppingBag /></Link>
          </Button>
        ) : null}
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border text-foreground lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <nav className="border-t border-border/70 bg-card px-4 py-4 lg:hidden">
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "text-primary" }}
                  className="block py-2 text-sm text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to={accountLink}
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center gap-2 rounded-sm border border-primary/50 px-4 py-2 text-xs font-semibold tracking-wide text-primary"
              >
                <UserRound className="h-4 w-4" />
                {accountLabel}
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
