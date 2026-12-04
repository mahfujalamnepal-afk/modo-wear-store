import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import { BRAND } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="editorial-container py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="space-y-4">
            <Link
              to="/"
              className="font-display text-lg font-semibold tracking-[0.22em] text-foreground uppercase"
            >
              {BRAND.name}
            </Link>
            <p className="text-sm text-muted-foreground">{BRAND.slogan}</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Minimalist unisex essentials designed for everyday comfort, versatility, and quiet confidence.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="editorial-eyebrow text-foreground">Shop</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link to="/shop" search={{ q: undefined, collection: undefined }} className="hover:text-foreground">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/new-arrivals" className="hover:text-foreground">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-foreground">
                  Collections
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-foreground">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="editorial-eyebrow text-foreground">Information</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link to="/about" className="hover:text-foreground">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-foreground">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="hover:text-foreground">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link to="/returns" className="hover:text-foreground">
                  Return & Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="editorial-eyebrow text-foreground">Connect</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-foreground"
                >
                  <Instagram className="h-4 w-4" strokeWidth={1.6} />
                  <span>Instagram ({BRAND.instagramHandle})</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${BRAND.whatsappNumber.replace(/[^\d]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-foreground"
                >
                  WhatsApp: {BRAND.whatsappNumber}
                </a>
              </li>
              <li>{BRAND.location}</li>
              <li className="pt-2">
                <Link to="/admin" className="text-xs tracking-[0.12em] uppercase hover:text-foreground">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-border pt-8 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p>Nepal &middot; Prices in NPR (Rs.)</p>
        </div>
      </div>
    </footer>
  );
}