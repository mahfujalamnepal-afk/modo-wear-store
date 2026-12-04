import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { ProductCard } from "@/components/ProductCard";
import { getCollections, getProducts } from "@/lib/store.functions";

const shopSearchSchema = z.object({
  q: z.string().optional(),
  collection: z.string().optional(),
});

const collectionsQuery = queryOptions({
  queryKey: ["collections"],
  queryFn: () => getCollections(),
});

function productsQuery(collection?: string, q?: string) {
  return queryOptions({
    queryKey: ["products", { collection: collection ?? "", q: q ?? "" }],
    queryFn: () =>
      getProducts({
        data: {
          ...(collection ? { collectionSlug: collection } : {}),
          ...(q ? { search: q } : {}),
        },
      }),
  });
}

export const Route = createFileRoute("/shop")({
  validateSearch: (search) => shopSearchSchema.parse(search),
  loaderDeps: ({ search }) => ({ collection: search.collection, q: search.q }),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(collectionsQuery),
      context.queryClient.ensureQueryData(productsQuery(deps.collection, deps.q)),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Shop All — MODO WEAR" },
      {
        name: "description",
        content: "Explore MODO WEAR's minimalist unisex collection of t-shirts, hoodies, sweatshirts, shirts, and bottom wear in Nepal.",
      },
      { property: "og:title", content: "Shop All — MODO WEAR" },
      { property: "og:description", content: "Minimalist unisex fashion and everyday streetwear in Nepal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { collection, q } = Route.useSearch();
  const navigate = useNavigate();
  const { data: collections } = useSuspenseQuery(collectionsQuery);
  const { data: products } = useSuspenseQuery(productsQuery(collection, q));

  return (
    <div className="editorial-container py-14 md:py-20">
      <div className="border-b border-border pb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight uppercase md:text-5xl">
          {q ? `Search: "${q}"` : "Shop"}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {products.length} {products.length === 1 ? "piece" : "pieces"} available
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Link
            to="/shop"
            search={{ collection: undefined, q }}
            className={`border px-4 py-2 text-xs tracking-[0.14em] uppercase transition-colors ${
              !collection
                ? "border-foreground bg-foreground text-background"
                : "border-border text-foreground hover:border-foreground"
            }`}
          >
            All
          </Link>
          {collections.map((col) => (
            <Link
              key={col.id}
              to="/shop"
              search={{ collection: col.slug, q }}
              className={`border px-4 py-2 text-xs tracking-[0.14em] uppercase transition-colors ${
                collection === col.slug
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-foreground hover:border-foreground"
              }`}
            >
              {col.name}
            </Link>
          ))}
          {q && (
            <button
              type="button"
              onClick={() => navigate({ to: "/shop", search: { collection, q: undefined } })}
              className="ml-2 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Clear search
            </button>
          )}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-sm text-muted-foreground">No pieces matched your selection.</p>
          <Link
            to="/shop"
            search={{ collection: undefined, q: undefined }}
            className="mt-6 inline-block border border-foreground px-6 py-3 text-xs tracking-[0.18em] uppercase hover:bg-foreground hover:text-background"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 md:gap-y-12">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}