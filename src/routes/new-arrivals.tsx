import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/store.functions";

const newArrivalsPageQuery = queryOptions({
  queryKey: ["products", "new-arrivals-all"],
  queryFn: () => getProducts({ data: { newArrivalsOnly: true, limit: 40 } }),
});

export const Route = createFileRoute("/new-arrivals")({
  loader: ({ context }) => context.queryClient.ensureQueryData(newArrivalsPageQuery),
  head: () => ({
    meta: [
      { title: "New Arrivals — MODO WEAR" },
      { name: "description", content: "Discover the latest minimalist unisex releases from MODO WEAR." },
      { property: "og:title", content: "New Arrivals — MODO WEAR" },
      { property: "og:description", content: "The latest unisex streetwear drops from MODO WEAR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewArrivalsPage,
});

function NewArrivalsPage() {
  const { data: products } = useSuspenseQuery(newArrivalsPageQuery);

  return (
    <div className="editorial-container py-14 md:py-20">
      <div className="border-b border-border pb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight uppercase md:text-5xl">
          New Arrivals
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Fresh unisex silhouettes crafted in heavyweight cotton, structured fleece, and crisp tailoring.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6 md:gap-y-12">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}