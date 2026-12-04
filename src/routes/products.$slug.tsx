import { useState } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/ProductCard";
import { buildWhatsAppOrderUrl, formatNpr } from "@/lib/brand";
import { useCart } from "@/lib/cart";
import { getProductBySlug } from "@/lib/store.functions";

function productDetailQuery(slug: string) {
  return queryOptions({
    queryKey: ["product", slug],
    queryFn: () => getProductBySlug({ data: { slug } }),
  });
}

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(productDetailQuery(params.slug));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.product.name} — MODO WEAR` : "Product — MODO WEAR" },
      {
        name: "description",
        content: loaderData?.product.description || "Minimalist unisex apparel from MODO WEAR Nepal.",
      },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.product.name} — MODO WEAR` : "Product — MODO WEAR",
      },
      {
        property: "og:description",
        content: loaderData?.product.description || "Minimalist unisex apparel from MODO WEAR.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(productDetailQuery(slug));
  const { addItem, setIsOpen } = useCart();

  if (!data) return null;
  const { product, related } = data;

  const gallery = product.images.length > 0 ? product.images : ["/images/hero-editorial.jpg"];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] ?? "M");
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] ?? "Black");
  const [quantity, setQuantity] = useState(1);

  const currentImage = gallery[activeImageIdx] ?? gallery[0] ?? "/images/hero-editorial.jpg";

  function addSelectedToCart() {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceNpr: product.price_npr,
      image: gallery[0] ?? "/images/hero-editorial.jpg",
      size: selectedSize,
      color: selectedColor,
      quantity,
      availableSizes: product.sizes,
      availableColors: product.colors,
    });
  }

  function handleAddToCart() {
    if (product.is_sold_out) return;
    addSelectedToCart();
    toast.success(`Added ${product.name} (${selectedSize}) to bag`);
    setIsOpen(true);
  }

  function handleBuyNow() {
    if (product.is_sold_out) return;
    addSelectedToCart();
    navigate({ to: "/checkout" });
  }

  const whatsappSingleUrl = buildWhatsAppOrderUrl(
    [
      {
        name: product.name,
        size: selectedSize,
        color: selectedColor,
        quantity,
        priceNpr: product.price_npr,
      },
    ],
    product.price_npr * quantity,
  );

  return (
    <div className="editorial-container py-10 md:py-16">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" search={{ q: undefined, collection: undefined }} className="hover:text-foreground">
          Shop
        </Link>
        {product.collection && (
          <>
            <span>/</span>
            <Link
              to="/collections/$slug"
              params={{ slug: product.collection.slug }}
              className="hover:text-foreground"
            >
              {product.collection.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="aspect-[3/4] w-full overflow-hidden bg-surface-subtle">
            <img
              src={currentImage}
              alt={product.name}
              className="h-full w-full object-cover object-center"
            />
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[3/4] overflow-hidden border bg-surface-subtle transition-opacity ${
                    idx === activeImageIdx ? "border-foreground opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={imgUrl} alt={`${product.name} view ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col lg:col-span-5">
          <div className="border-b border-border pb-6">
            <div className="flex items-center justify-between gap-4">
              {product.collection && (
                <span className="editorial-eyebrow text-muted-foreground">{product.collection.name}</span>
              )}
              <span className="text-xs tracking-[0.14em] uppercase">
                {product.is_sold_out ? "Sold Out" : "In Stock"}
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-xl font-medium tabular-nums">{formatNpr(product.price_npr)}</p>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{product.description}</p>

          {/* Color selector */}
          {product.colors.length > 0 && (
            <div className="mt-8">
              <p className="text-xs font-medium tracking-[0.16em] uppercase">
                Color: <span className="font-normal text-muted-foreground">{selectedColor}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`border px-4 py-2 text-xs tracking-wide transition-colors ${
                      selectedColor === color
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-foreground hover:border-foreground"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size selector */}
          <div className="mt-7">
            <p className="text-xs font-medium tracking-[0.16em] uppercase">
              Size: <span className="font-normal text-muted-foreground">{selectedSize}</span>
            </p>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`border py-3 text-xs font-medium tracking-wider uppercase transition-colors ${
                    selectedSize === size
                      ? "border-foreground bg-foreground text-background"
                      : "border-border text-foreground hover:border-foreground"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity selector */}
          <div className="mt-7">
            <p className="text-xs font-medium tracking-[0.16em] uppercase">Quantity</p>
            <div className="mt-3 inline-flex items-center border border-border">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center hover:bg-muted"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-medium tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="flex h-11 w-11 items-center justify-center hover:bg-muted"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 space-y-3">
            <button
              type="button"
              disabled={product.is_sold_out}
              onClick={handleAddToCart}
              className="w-full bg-primary py-4 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {product.is_sold_out ? "Sold Out" : "Add to Cart"}
            </button>
            <button
              type="button"
              disabled={product.is_sold_out}
              onClick={handleBuyNow}
              className="w-full border border-foreground py-4 text-xs font-semibold tracking-[0.2em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
            >
              Buy Now
            </button>
            {!product.is_sold_out && (
              <a
                href={whatsappSingleUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center border border-border py-3.5 text-xs font-medium tracking-[0.16em] text-foreground uppercase transition-colors hover:border-foreground"
              >
                Order Directly via WhatsApp
              </a>
            )}
          </div>

          <div className="mt-8 space-y-2 border-t border-border pt-6 text-xs text-muted-foreground">
            <p>Cash on Delivery available across Nepal.</p>
            <p>Unisex tailored fit &middot; Easy 7-day size exchange.</p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-24 border-t border-border pt-16">
          <h2 className="mb-10 font-display text-2xl font-semibold tracking-tight uppercase">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}