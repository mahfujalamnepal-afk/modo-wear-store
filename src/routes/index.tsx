import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Instagram } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { BRAND } from "@/lib/brand";
import { getCollections, getProducts } from "@/lib/store.functions";

const homeCollectionsQuery = queryOptions({
  queryKey: ["collections"],
  queryFn: () => getCollections(),
});

const newArrivalsQuery = queryOptions({
  queryKey: ["products", "new-arrivals"],
  queryFn: () => getProducts({ data: { newArrivalsOnly: true, limit: 8 } }),
});

const featuredProductsQuery = queryOptions({
  queryKey: ["products", "featured"],
  queryFn: () => getProducts({ data: { featuredOnly: true, limit: 4 } }),
});

const INSTAGRAM_GALLERY = [
  { src: "/images/col-tshirts.jpg", alt: "MODO WEAR monochrome t-shirt lookbook" },
  { src: "/images/col-hoodies.jpg", alt: "MODO WEAR heavyweight hoodie silhouette" },
  { src: "/images/col-shirts.jpg", alt: "MODO WEAR tailored poplin shirt" },
  { src: "/images/col-sweatshirts.jpg", alt: "MODO WEAR structured crewneck" },
  { src: "/images/col-bottomwear.jpg", alt: "MODO WEAR wide-leg trouser" },
  { src: "/images/col-essentials.jpg", alt: "MODO WEAR unisex essentials campaign" },
];

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(homeCollectionsQuery),
      context.queryClient.ensureQueryData(newArrivalsQuery),
      context.queryClient.ensureQueryData(featuredProductsQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "MODO WEAR — Minimalist Unisex Clothing & Streetwear Nepal" },
      {
        name: "description",
        content: "Wear Your Identity. Shop minimalist unisex t-shirts, hoodies, sweatshirts, shirts, and wide-leg trousers from MODO WEAR in Nepal.",
      },
      { property: "og:title", content: "MODO WEAR — Less, But Better." },
      {
        property: "og:description",
        content: "Everyday essentials. Elevated. Minimalist unisex streetwear crafted in Nepal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: collections } = useSuspenseQuery(homeCollectionsQuery);
  const { data: newArrivals } = useSuspenseQuery(newArrivalsQuery);
  const { data: featured } = useSuspenseQuery(featuredProductsQuery);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[84vh] min-h-[540px] max-h-[880px] w-full overflow-hidden bg-surface-inverse">
        <img
          src="/images/hero-editorial.jpg"
          alt="MODO WEAR minimalist unisex fashion campaign"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-hero-scrim" />
        <div className="editorial-container absolute inset-0 flex flex-col justify-end pb-16 md:justify-center md:pb-0">
          <div className="max-w-xl space-y-5 text-surface-inverse-foreground">
            <p className="editorial-eyebrow opacity-90">{BRAND.slogan}</p>
            <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              LESS, BUT BETTER.
            </h1>
            <p className="text-base font-normal tracking-wide opacity-90 sm:text-lg">
              Everyday essentials. Elevated.
            </p>
            <div className="pt-3">
              <Link
                to="/shop"
                search={{ q: undefined, collection: undefined }}
                className="inline-flex items-center gap-3 bg-background px-8 py-4 text-xs font-semibold tracking-[0.2em] text-foreground uppercase transition-opacity hover:opacity-90"
              >
                <span>SHOP NOW</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="editorial-container py-20 md:py-28">
        <div className="mb-10 flex items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight uppercase md:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/new-arrivals"
            className="text-xs font-medium tracking-[0.16em] text-foreground uppercase underline underline-offset-4 hover:opacity-70"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 md:gap-y-12">
          {newArrivals.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Shop by Collection */}
      <section className="border-t border-border bg-surface-subtle py-20 md:py-28">
        <div className="editorial-container">
          <div className="mb-10 flex items-end justify-between gap-4 border-b border-border pb-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight uppercase md:text-3xl">
              Shop by Collection
            </h2>
            <Link
              to="/collections"
              className="text-xs font-medium tracking-[0.16em] text-foreground uppercase underline underline-offset-4 hover:opacity-70"
            >
              All Collections
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            {collections.map((col) => (
              <Link
                key={col.id}
                to="/collections/$slug"
                params={{ slug: col.slug }}
                className="group relative aspect-[3/4] overflow-hidden bg-surface-inverse"
              >
                {col.image_url && (
                  <img
                    src={col.image_url}
                    alt={col.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-surface-inverse/70 via-surface-inverse/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5 text-surface-inverse-foreground md:p-7">
                  <span className="font-display text-lg font-medium tracking-wide uppercase md:text-xl">
                    {col.name}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.6}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Statement */}
      <section className="border-t border-border bg-background py-24 md:py-36">
        <div className="editorial-container max-w-4xl text-center">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl">
            &ldquo;Fashion is not about fitting in. It&apos;s about being yourself.&rdquo;
          </h2>
          <p className="mx-auto mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            MODO WEAR is a modern unisex clothing label built around comfort, simplicity, and
            versatility. Every silhouette is designed with clean proportions and enduring fabrics —
            made to move effortlessly through everyday life without excess.
          </p>
          <div className="mt-10">
            <Link
              to="/about"
              className="inline-flex border border-foreground px-7 py-3.5 text-xs font-medium tracking-[0.18em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-t border-border bg-background py-20 md:py-28">
        <div className="editorial-container">
          <div className="mb-10 flex items-end justify-between gap-4 border-b border-border pb-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight uppercase md:text-3xl">
              Featured Products
            </h2>
            <Link
              to="/shop"
              search={{ q: undefined, collection: undefined }}
              className="text-xs font-medium tracking-[0.16em] text-foreground uppercase underline underline-offset-4 hover:opacity-70"
            >
              Shop All
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 md:gap-y-12">
            {featured.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Section */}
      <section className="border-t border-border bg-surface-subtle py-20 md:py-28">
        <div className="editorial-container">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight uppercase md:text-3xl">
                FOLLOW THE MODO MOVEMENT
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{BRAND.instagramHandle}</p>
            </div>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 border border-foreground bg-foreground px-6 py-3 text-xs font-medium tracking-[0.18em] text-background uppercase transition-opacity hover:opacity-85"
            >
              <Instagram className="h-4 w-4" strokeWidth={1.6} />
              <span>Follow on Instagram</span>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 md:gap-4">
            {INSTAGRAM_GALLERY.map((photo, index) => (
              <a
                key={index}
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="group relative aspect-square overflow-hidden bg-surface-inverse"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-surface-inverse/0 transition-colors duration-300 group-hover:bg-surface-inverse/35">
                  <Instagram
                    className="h-5 w-5 text-surface-inverse-foreground opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    strokeWidth={1.6}
                  />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
