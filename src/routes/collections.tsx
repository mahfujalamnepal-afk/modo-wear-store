import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { getCollections } from "@/lib/store.functions";

const collectionsPageQuery = queryOptions({
  queryKey: ["collections"],
  queryFn: () => getCollections(),
});

export const Route = createFileRoute("/collections")({
  loader: ({ context }) => context.queryClient.ensureQueryData(collectionsPageQuery),
  head: () => ({
    meta: [
      { title: "Collections — MODO WEAR" },
      {
        name: "description",
        content: "Shop MODO WEAR by category: T-Shirts, Sweatshirts, Hoodies, Shirts, Bottom Wear, and Unisex Essentials.",
      },
      { property: "og:title", content: "Collections — MODO WEAR" },
      { property: "og:description", content: "Explore all MODO WEAR unisex fashion collections." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CollectionsPage,
});

function CollectionsPage() {
  const { data: collections } = useSuspenseQuery(collectionsPageQuery);

  return (
    <div className="editorial-container py-14 md:py-20">
      <div className="border-b border-border pb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight uppercase md:text-5xl">
          Collections
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Explore our architectural foundations across six core unisex categories.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((col) => (
          <Link
            key={col.id}
            to="/collections/$slug"
            params={{ slug: col.slug }}
            className="group flex flex-col"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-surface-subtle">
              {col.image_url && (
                <img
                  src={col.image_url}
                  alt={col.name}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                />
              )}
            </div>
            <div className="mt-4 flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-lg font-medium uppercase">{col.name}</h2>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.6}
              />
            </div>
            {col.description && (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{col.description}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}