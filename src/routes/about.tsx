import { createFileRoute, Link } from "@tanstack/react-router";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — MODO WEAR" },
      {
        name: "description",
        content: "Learn about MODO WEAR, a minimalist unisex fashion and streetwear brand from Nepal built on comfort, simplicity, and versatility.",
      },
      { property: "og:title", content: "About Us — MODO WEAR" },
      { property: "og:description", content: "Wear Your Identity. The philosophy behind MODO WEAR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="editorial-container py-16 md:py-24">
      <div className="max-w-3xl">
        <p className="editorial-eyebrow text-muted-foreground">{BRAND.slogan}</p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight uppercase md:text-6xl">
          Less, But Better.
        </h1>
        <p className="mt-8 text-base leading-relaxed text-muted-foreground md:text-lg">
          MODO WEAR was founded in Nepal with a single belief: clothing should quiet the noise, not
          add to it. We design minimalist unisex essentials that sit effortlessly between tailored
          simplicity and modern streetwear.
        </p>
      </div>

      <div className="mt-14 aspect-[16/9] w-full overflow-hidden bg-surface-subtle">
        <img
          src="/images/hero-editorial.jpg"
          alt="MODO WEAR studio editorial"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="mt-16 grid grid-cols-1 gap-10 border-t border-border pt-14 md:grid-cols-3">
        <div>
          <h2 className="font-display text-lg font-medium uppercase">Unisex Proportions</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Every pattern is drafted for relaxed movement and clean structure across all frames,
            removing arbitrary boundaries in everyday dressing.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-medium uppercase">Enduring Fabrics</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            From 280 GSM combed cotton tees to 460 GSM heavyweight fleece, we prioritize tactile
            substance that holds its shape season after season.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-medium uppercase">Everyday Identity</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Monochrome palettes and restrained details let the wearer lead — never loud logos or
            fleeting trends.
          </p>
        </div>
      </div>

      <div className="mt-16">
        <Link
          to="/shop"
          search={{ q: undefined, collection: undefined }}
          className="inline-block bg-primary px-8 py-4 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase"
        >
          Explore the Collection
        </Link>
      </div>
    </div>
  );
}