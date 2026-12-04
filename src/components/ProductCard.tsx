import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { formatNpr } from "@/lib/brand";
import { useCart } from "@/lib/cart";
import type { ProductWithCollection } from "@/lib/store.functions";

interface ProductCardProps {
  product: ProductWithCollection;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, setIsOpen } = useCart();
  const primaryImage = product.images[0] ?? "/images/hero-editorial.jpg";
  const alternateImage = product.images[1] ?? null;
  const defaultColor = product.colors[0] ?? "Black";

  function handleQuickAdd(size: string) {
    if (product.is_sold_out) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceNpr: product.price_npr,
      image: primaryImage,
      size,
      color: defaultColor,
      availableSizes: product.sizes,
      availableColors: product.colors,
    });
    toast.success(`Added ${product.name} (${size}) to bag`);
    setIsOpen(true);
  }

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-subtle">
        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="block h-full w-full"
        >
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover object-center transition-all duration-500 ${
              alternateImage ? "group-hover:opacity-0" : "group-hover:scale-[1.03]"
            }`}
          />
          {alternateImage && (
            <img
              src={alternateImage}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        {product.is_sold_out ? (
          <span className="absolute top-3 left-3 bg-foreground px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-background uppercase">
            Sold Out
          </span>
        ) : (
          <div className="absolute inset-x-0 bottom-0 translate-y-full border-t border-border bg-background/95 p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <p className="mb-2 text-center text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Quick Add
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleQuickAdd(size)}
                  className="min-w-[30px] border border-border px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className="text-sm font-medium text-foreground transition-opacity hover:opacity-70"
          >
            {product.name}
          </Link>
          <span className="shrink-0 text-sm text-foreground tabular-nums">
            {formatNpr(product.price_npr)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{product.sizes.join(" / ")}</span>
          {!product.is_sold_out && (
            <button
              type="button"
              onClick={() => handleQuickAdd(product.sizes[0] ?? "M")}
              className="text-[11px] tracking-[0.12em] text-foreground underline underline-offset-4 md:hidden"
            >
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}