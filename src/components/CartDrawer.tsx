import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { buildWhatsAppOrderUrl, formatNpr } from "@/lib/brand";
import { useCart } from "@/lib/cart";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, subtotal, totalCount } = useCart();

  if (!isOpen) return null;

  const whatsappUrl = buildWhatsAppOrderUrl(
    items.map((i) => ({
      name: i.name,
      size: i.size,
      color: i.color,
      quantity: i.quantity,
      priceNpr: i.priceNpr,
    })),
    subtotal,
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="fixed inset-0 bg-foreground/35 backdrop-blur-[1px]"
        onClick={() => setIsOpen(false)}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="font-display text-sm font-semibold tracking-[0.18em] uppercase">
            Shopping Bag ({totalCount})
          </h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1 text-muted-foreground hover:text-foreground"
            aria-label="Close shopping bag"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center space-y-5 text-center">
              <p className="text-sm text-muted-foreground">Your shopping bag is currently empty.</p>
              <Link
                to="/shop"
                search={{ q: undefined, collection: undefined }}
                onClick={() => setIsOpen(false)}
                className="border border-foreground px-6 py-3 text-xs font-medium tracking-[0.18em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-5 first:pt-0">
                  <Link
                    to="/products/$slug"
                    params={{ slug: item.slug }}
                    onClick={() => setIsOpen(false)}
                    className="h-28 w-22 shrink-0 overflow-hidden bg-surface-subtle"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover object-center"
                      />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to="/products/$slug"
                          params={{ slug: item.slug }}
                          onClick={() => setIsOpen(false)}
                          className="text-sm font-medium text-foreground hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.size, item.color)}
                          className="text-muted-foreground hover:text-foreground"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Size: {item.size}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                      <p className="mt-1 text-sm font-medium">{formatNpr(item.priceNpr)}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-border">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.size, item.color, item.quantity - 1)
                          }
                          className="flex h-8 w-8 items-center justify-center text-foreground hover:bg-muted"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.size, item.color, item.quantity + 1)
                          }
                          className="flex h-8 w-8 items-center justify-center text-foreground hover:bg-muted"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-xs font-medium tabular-nums">
                        {formatNpr(item.priceNpr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-border px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="tracking-[0.12em] text-muted-foreground uppercase">Subtotal</span>
              <span className="font-medium tabular-nums">{formatNpr(subtotal)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Cash on Delivery across Nepal. Shipping confirmed at checkout.
            </p>
            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <Link
                to="/checkout"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center justify-center bg-primary px-5 py-3.5 text-xs font-medium tracking-[0.18em] text-primary-foreground uppercase transition-opacity hover:opacity-90"
              >
                Proceed to Checkout
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center border border-foreground px-5 py-3 text-xs font-medium tracking-[0.16em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
              >
                Order via WhatsApp
              </a>
              <div className="flex items-center justify-between pt-1 text-xs">
                <Link
                  to="/cart"
                  onClick={() => setIsOpen(false)}
                  className="underline underline-offset-4 hover:opacity-70"
                >
                  View Full Bag
                </Link>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}