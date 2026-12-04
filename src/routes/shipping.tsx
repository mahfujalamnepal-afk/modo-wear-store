import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/shipping")({
  head: () => ({
    meta: [
      { title: "Shipping & Delivery — MODO WEAR" },
      { name: "description", content: "Nepal-wide delivery timelines and Cash on Delivery details for MODO WEAR." },
      { property: "og:title", content: "Shipping & Delivery — MODO WEAR" },
      { property: "og:description", content: "Delivery across Kathmandu Valley and major cities in Nepal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShippingPage,
});

function ShippingPage() {
  return (
    <div className="editorial-container max-w-3xl py-16 md:py-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight uppercase md:text-5xl">
        Shipping &amp; Delivery
      </h1>
      <div className="mt-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          We deliver across Kathmandu Valley (Kathmandu, Lalitpur, Bhaktapur) and major cities
          throughout Nepal including Pokhara, Biratnagar, Chitwan, Butwal, and Dharan.
        </p>
        <div className="border-t border-border pt-6">
          <h2 className="font-display text-base font-medium text-foreground uppercase">
            Delivery Timelines
          </h2>
          <p className="mt-2">
            Kathmandu Valley orders typically arrive within 1–2 business days. Outside-valley
            shipments arrive within 2–5 business days depending on location.
          </p>
        </div>
        <div className="border-t border-border pt-6">
          <h2 className="font-display text-base font-medium text-foreground uppercase">
            Payment Options
          </h2>
          <p className="mt-2">
            Cash on Delivery (NPR) is available nationwide. Orders can also be confirmed directly
            through WhatsApp. Digital wallet checkout via eSewa and Khalti is being prepared.
          </p>
        </div>
      </div>
    </div>
  );
}