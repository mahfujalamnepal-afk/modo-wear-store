import { createFileRoute } from "@tanstack/react-router";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — MODO WEAR" },
      { name: "description", content: "Reach MODO WEAR via WhatsApp, Instagram, or email for sizing and Nepal orders." },
      { property: "og:title", content: "Contact Us — MODO WEAR" },
      { property: "og:description", content: "Get in touch with MODO WEAR in Kathmandu, Nepal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="editorial-container max-w-3xl py-16 md:py-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight uppercase md:text-5xl">
        Contact Us
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Questions about sizing, orders, or collaborations? Reach our team directly.
      </p>

      <div className="mt-12 divide-y divide-border border-y border-border">
        <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-center">
          <span className="editorial-eyebrow text-muted-foreground">WhatsApp Orders</span>
          <a
            href={`https://wa.me/${BRAND.whatsappNumber.replace(/[^\d]/g, "")}`}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium underline underline-offset-4"
          >
            {BRAND.whatsappNumber}
          </a>
        </div>
        <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-center">
          <span className="editorial-eyebrow text-muted-foreground">Instagram</span>
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium underline underline-offset-4"
          >
            {BRAND.instagramHandle}
          </a>
        </div>
        <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-center">
          <span className="editorial-eyebrow text-muted-foreground">Email</span>
          <a href={`mailto:${BRAND.email}`} className="text-sm font-medium underline underline-offset-4">
            {BRAND.email}
          </a>
        </div>
        <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-center">
          <span className="editorial-eyebrow text-muted-foreground">Studio</span>
          <span className="text-sm">{BRAND.location}</span>
        </div>
      </div>
    </div>
  );
}