import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { buildWhatsAppOrderUrl, formatNpr } from "@/lib/brand";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Shopping Bag — MODO WEAR" },
      { name: "description", content: "Review your MODO WEAR shopping bag and proceed to Nepal checkout or WhatsApp ordering." },
      { property: "og:title", content: "Shopping Bag — MODO WEAR" },
      { property: "og:description", content: "Review your MODO WEAR shopping bag." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, updateQuantity, updateVariant, removeItem, subtotal, totalCount } = useCart();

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
    <div className="editorial-container py-14 md:py-20">
      <div className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight uppercase md:text-5xl">
          Shopping Bag ({totalCount})
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-sm text-muted-foreground">Your shopping bag is empty.</p>
          <Link
            to="/shop"
            search={{ q: undefined, collection: undefined }}
            className="mt-6 inline-block bg-primary px-8 py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="divide-y divide-border lg:col-span-8">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex flex-col gap-5 py-6 first:pt-0 sm:flex-row"
              >
                <Link
                  to="/products/$slug"
                  params={{ slug: item.slug }}
                  className="aspect-[3/4] w-28 shrink-0 overflow-hidden bg-surface-subtle"
                >
                  {item.image && (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        to="/products/$slug"
                        params={{ slug: item.slug }}
                        className="font-display text-base font-medium hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                        {formatNpr(item.priceNpr)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.size, item.color)}
                      className="text-muted-foreground hover:text-foreground"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Size</span>
                        <select
                          value={item.size}
                          onChange={(e) =>
                            updateVariant(item.productId, item.size, item.color, e.target.value, item.color)
                          }
                          className="border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                        >
                          {(item.availableSizes.length > 0 ? item.availableSizes : [item.size]).map((sz) => (
                            <option key={sz} value={sz}>
                              {sz}
                            </option>
                          ))}
                        </select>
                      </label>

                      {item.availableColors.length > 0 && (
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Color</span>
                          <select
                            value={item.color}
                            onChange={(e) =>
                              updateVariant(item.productId, item.size, item.color, item.size, e.target.value)
                            }
                            className="border border-border bg-background px-2.5 py-1.5 text-xs text-foreground"
                          >
                            {item.availableColors.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <div className="inline-flex items-center border border-border">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.size, item.color, item.quantity - 1)
                          }
                          className="flex h-8 w-8 items-center justify-center hover:bg-muted"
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
                          className="flex h-8 w-8 items-center justify-center hover:bg-muted"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm font-medium tabular-nums">
                      {formatNpr(item.priceNpr * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit border border-border bg-surface-subtle p-6 md:p-8 lg:col-span-4">
            <h2 className="font-display text-sm font-semibold tracking-[0.18em] uppercase">
              Order Summary
            </h2>
            <div className="mt-6 space-y-3 border-b border-border pb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{formatNpr(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery (Nepal)</span>
                <span className="text-xs uppercase">Calculated on dispatch</span>
              </div>
            </div>
            <div className="mt-5 flex justify-between text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatNpr(subtotal)}</span>
            </div>

            <div className="mt-7 space-y-3">
              <Link
                to="/checkout"
                className="flex w-full items-center justify-center bg-primary py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase transition-opacity hover:opacity-90"
              >
                Proceed to Checkout
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center border border-foreground py-3.5 text-xs font-medium tracking-[0.16em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
              >
                Order via WhatsApp
              </a>
              <Link
                to="/shop"
                search={{ q: undefined, collection: undefined }}
                className="block pt-2 text-center text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}