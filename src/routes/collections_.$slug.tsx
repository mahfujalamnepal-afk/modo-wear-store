import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ProductCard } from "@/components/ProductCard";
import { getCollections, getProducts } from "@/lib/store.functions";

function collectionProductsQuery(slug: string) {
  return queryOptions({
    queryKey: ["products", "collection", slug],
    queryFn: () => getProducts({ data: { collectionSlug: slug, limit: 60 } }),
  });
}

const allCollectionsQuery = queryOptions({
  queryKey: ["collections"],
  queryFn: () => getCollections(),
});

export const Route = createFileRoute("/collections_/$slug")({
  loader: async ({ context, params }) => {
    const [collections] = await Promise.all([
      context.queryClient.ensureQueryData(allCollectionsQuery),
      context.queryClient.ensureQueryData(collectionProductsQuery(params.slug)),
    ]);
    const current = collections.find((c) => c.slug === params.slug);
    if (!current) throw notFound();
    return { collection: current };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.collection.name} — MODO WEAR` : "Collection — MODO WEAR" },
      {
        name: "description",
        content: loaderData?.collection.description || "Explore MODO WEAR unisex collection.",
      },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.collection.name} — MODO WEAR` : "Collection — MODO WEAR",
      },
      {
        property: "og:description",
        content: loaderData?.collection.description || "Minimalist unisex clothing from MODO WEAR.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CollectionDetailPage,
});

function CollectionDetailPage() {
  const { slug } = Route.useParams();
  const { collection } = Route.useLoaderData();
  const { data: products } = useSuspenseQuery(collectionProductsQuery(slug));

  return (
    <div className="editorial-container py-14 md:py-20">
      <div className="border-b border-border pb-8">
        <Link
          to="/collections"
          className="text-xs tracking-[0.16em] text-muted-foreground uppercase hover:text-foreground"
        >
          &larr; All Collections
        </Link>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight uppercase md:text-5xl">
          {collection.name}
        </h1>
        {collection.description && (
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">{collection.description}</p>
        )}
      </div>

      {products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm text-muted-foreground">No pieces in this collection yet.</p>
          <Link
            to="/shop"
            search={{ q: undefined, collection: undefined }}
            className="mt-6 inline-block border border-foreground px-6 py-3 text-xs tracking-[0.18em] uppercase"
          >
            Explore All Products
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