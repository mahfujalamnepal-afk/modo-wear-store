import { createFileRoute } from "@tanstack/react-router";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/returns")({
  head: () => ({
    meta: [
      { title: "Return & Exchange Policy — MODO WEAR" },
      { name: "description", content: "Easy 7-day size exchange and return policy for MODO WEAR orders in Nepal." },
      { property: "og:title", content: "Return & Exchange Policy — MODO WEAR" },
      { property: "og:description", content: "7-day return and exchange guidelines at MODO WEAR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReturnsPage,
});

function ReturnsPage() {
  return (
    <div className="editorial-container max-w-3xl py-16 md:py-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight uppercase md:text-5xl">
        Return &amp; Exchange Policy
      </h1>
      <div className="mt-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          Items may be exchanged for a different size or returned within 7 days of delivery,
          provided they are unworn, unwashed, and have all original tags attached.
        </p>
        <p>
          To initiate an exchange or return, message us on WhatsApp at {BRAND.whatsappNumber} with
          your order reference number and preferred replacement size.
        </p>
      </div>
    </div>
  );
}