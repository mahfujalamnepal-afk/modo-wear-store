import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { toast } from "sonner";
import {
  BRAND,
  PAYMENT_METHODS,
  buildWhatsAppOrderUrl,
  formatNpr,
  type PaymentMethod,
} from "@/lib/brand";
import { useCart } from "@/lib/cart";
import { placeOrder } from "@/lib/store.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — MODO WEAR" },
      { name: "description", content: "Complete your MODO WEAR order with Cash on Delivery across Nepal or WhatsApp ordering." },
      { property: "og:title", content: "Checkout — MODO WEAR" },
      { property: "og:description", content: "Cash on Delivery and WhatsApp checkout for Nepal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutPage,
});

interface OrderReceipt {
  orderNumber: string;
  totalNpr: number;
  whatsappUrl: string;
}

function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const submitOrderFn = useServerFn(placeOrder);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [city, setCity] = useState<string>(BRAND.deliveryCities[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  async function submitWithMethod(method: PaymentMethod) {
    setErrorMsg(null);
    if (customerName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (customerPhone.trim().length < 7) {
      setErrorMsg("Please enter a valid Nepal phone number.");
      return;
    }
    if (deliveryAddress.trim().length < 4) {
      setErrorMsg("Please enter your delivery address.");
      return;
    }
    if (items.length === 0) {
      setErrorMsg("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitOrderFn({
        data: {
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          deliveryAddress: deliveryAddress.trim(),
          city,
          paymentMethod: method,
          notes: notes.trim(),
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        },
      });

      const waUrl = buildWhatsAppOrderUrl(
        res.items.map((i) => ({
          name: i.name,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
          priceNpr: i.unitPriceNpr,
        })),
        res.totalNpr,
        {
          name: customerName.trim(),
          phone: customerPhone.trim(),
          address: deliveryAddress.trim(),
          city,
          orderNumber: res.orderNumber,
        },
      );

      clearCart();
      setReceipt({
        orderNumber: res.orderNumber,
        totalNpr: res.totalNpr,
        whatsappUrl: waUrl,
      });
      toast.success(`Order ${res.orderNumber} placed`);

      if (method === "whatsapp") {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not submit your order. Please try again.";
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="editorial-container max-w-2xl py-20 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-foreground">
          <Check className="h-5 w-5" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight uppercase">
          Order Confirmed
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Thank you for shopping with {BRAND.name}. Your order reference is{" "}
          <span className="font-medium text-foreground">{receipt.orderNumber}</span>.
        </p>
        <p className="mt-2 text-base font-medium tabular-nums">
          Order Total: {formatNpr(receipt.totalNpr)}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={receipt.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full bg-primary px-7 py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase sm:w-auto"
          >
            Send Order on WhatsApp
          </a>
          <Link
            to="/shop"
            search={{ q: undefined, collection: undefined }}
            className="w-full border border-foreground px-7 py-4 text-xs font-semibold tracking-[0.18em] text-foreground uppercase sm:w-auto"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="editorial-container py-24 text-center">
        <h1 className="font-display text-3xl font-semibold uppercase">Checkout</h1>
        <p className="mt-4 text-sm text-muted-foreground">Your shopping bag is currently empty.</p>
        <Link
          to="/shop"
          search={{ q: undefined, collection: undefined }}
          className="mt-6 inline-block bg-primary px-8 py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  const directWhatsAppUrl = buildWhatsAppOrderUrl(
    items.map((i) => ({
      name: i.name,
      size: i.size,
      color: i.color,
      quantity: i.quantity,
      priceNpr: i.priceNpr,
    })),
    subtotal,
    {
      name: customerName.trim() || undefined,
      phone: customerPhone.trim() || undefined,
      address: deliveryAddress.trim() || undefined,
      city,
    },
  );

  return (
    <div className="editorial-container py-14 md:py-20">
      <div className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight uppercase md:text-5xl">
          Checkout
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitWithMethod(paymentMethod);
          }}
          className="space-y-8 lg:col-span-7"
        >
          <section className="space-y-5">
            <h2 className="font-display text-sm font-semibold tracking-[0.18em] uppercase">
              1. Delivery Information (Nepal)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customerName" className="block text-xs tracking-[0.12em] uppercase">
                  Full Name *
                </label>
                <input
                  id="customerName"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aarav Shrestha"
                  className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="customerPhone" className="block text-xs tracking-[0.12em] uppercase">
                  Phone Number *
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+977 98XXXXXXXX"
                  className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="deliveryAddress" className="block text-xs tracking-[0.12em] uppercase">
                Delivery Address *
              </label>
              <input
                id="deliveryAddress"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Street, Tole, Landmark"
                className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="city" className="block text-xs tracking-[0.12em] uppercase">
                  City *
                </label>
                <select
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none"
                >
                  {BRAND.deliveryCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="notes" className="block text-xs tracking-[0.12em] uppercase">
                  Delivery Note (Optional)
                </label>
                <input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery time"
                  className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 border-t border-border pt-8">
            <h2 className="font-display text-sm font-semibold tracking-[0.18em] uppercase">
              2. Payment Method
            </h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((pm) => (
                <label
                  key={pm.id}
                  className={`flex cursor-pointer items-start justify-between gap-4 border p-4 transition-colors ${
                    paymentMethod === pm.id ? "border-foreground bg-surface-subtle" : "border-border"
                  } ${!pm.available ? "cursor-not-allowed opacity-60" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={pm.id}
                      disabled={!pm.available}
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="mt-1 accent-foreground"
                    />
                    <div>
                      <p className="text-sm font-medium">{pm.label}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{pm.description}</p>
                    </div>
                  </div>
                  {!pm.available && (
                    <span className="border border-border px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase">
                      Coming Soon
                    </span>
                  )}
                </label>
              ))}
            </div>
          </section>

          {errorMsg && (
            <p role="alert" className="border border-destructive px-4 py-3 text-xs text-destructive">
              {errorMsg}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary py-4 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Placing Order..." : `Place Order (${formatNpr(subtotal)})`}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitWithMethod("whatsapp")}
              className="w-full border border-foreground py-4 text-xs font-semibold tracking-[0.16em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
            >
              Submit &amp; Order via WhatsApp
            </button>
          </div>

          <p className="text-xs text-muted-foreground">
            Prefer to chat first?{" "}
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline underline-offset-4"
            >
              Send this bag directly to WhatsApp ({BRAND.whatsappNumber})
            </a>
          </p>
        </form>

        <aside className="h-fit border border-border bg-surface-subtle p-6 md:p-8 lg:col-span-5">
          <h2 className="font-display text-sm font-semibold tracking-[0.18em] uppercase">
            Order Summary
          </h2>
          <ul className="mt-6 divide-y divide-border">
            {items.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-4 first:pt-0">
                <div className="h-20 w-16 shrink-0 overflow-hidden bg-background">
                  {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}
                </div>
                <div className="flex flex-1 justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Size: {item.size}
                      {item.color ? ` · ${item.color}` : ""} · Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 tabular-nums">{formatNpr(item.priceNpr * item.quantity)}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="tabular-nums">{formatNpr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold">
              <span>Total (NPR)</span>
              <span className="tabular-nums">{formatNpr(subtotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}