import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — MODO WEAR" },
      { name: "description", content: "How MODO WEAR collects and safeguards your order and delivery details." },
      { property: "og:title", content: "Privacy Policy — MODO WEAR" },
      { property: "og:description", content: "MODO WEAR customer privacy commitment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="editorial-container max-w-3xl py-16 md:py-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight uppercase md:text-5xl">
        Privacy Policy
      </h1>
      <div className="mt-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          MODO WEAR collects only the information needed to fulfill your order — your name, phone
          number, delivery address, and ordered items.
        </p>
        <p>
          Your details are used solely to confirm and deliver your purchase across Nepal and are
          never sold or shared with third-party advertisers.
        </p>
      </div>
    </div>
  );
}