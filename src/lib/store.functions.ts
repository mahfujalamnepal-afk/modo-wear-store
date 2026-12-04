import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Json } from "@/integrations/supabase/types";

export type CollectionRow = Database["public"]["Tables"]["collections"]["Row"];
export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

export interface ProductWithCollection extends ProductRow {
  collection: { id: string; name: string; slug: string } | null;
}

function createServerPublicClient() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const getCollections = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createServerPublicClient();
  const { data, error } = await supabase
    .from("collections")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(50);
  if (error) throw new Error(error.message);
  return data ?? [];
});

const productsFilterSchema = z
  .object({
    collectionSlug: z.string().optional(),
    newArrivalsOnly: z.boolean().optional(),
    featuredOnly: z.boolean().optional(),
    search: z.string().optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .optional();

export const getProducts = createServerFn({ method: "GET" })
  .inputValidator((input: z.infer<typeof productsFilterSchema>) =>
    productsFilterSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const supabase = createServerPublicClient();
    let collectionId: string | undefined;

    if (data?.collectionSlug) {
      const { data: col } = await supabase
        .from("collections")
        .select("id")
        .eq("slug", data.collectionSlug)
        .maybeSingle();
      if (!col) return [] as ProductWithCollection[];
      collectionId = col.id;
    }

    let query = supabase
      .from("products")
      .select("*, collection:collections(id, name, slug)")
      .order("created_at", { ascending: false })
      .limit(data?.limit ?? 60);

    if (collectionId) query = query.eq("collection_id", collectionId);
    if (data?.newArrivalsOnly) query = query.eq("is_new_arrival", true);
    if (data?.featuredOnly) query = query.eq("is_featured", true);
    if (data?.search && data.search.trim().length > 0) {
      const q = data.search.trim().replace(/[%_]/g, "");
      query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
    }

    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);
    return (rows ?? []) as unknown as ProductWithCollection[];
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().min(1) }).parse(input))
  .handler(async ({ data }) => {
    const supabase = createServerPublicClient();
    const { data: product, error } = await supabase
      .from("products")
      .select("*, collection:collections(id, name, slug)")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!product) return null;

    let relQuery = supabase
      .from("products")
      .select("*, collection:collections(id, name, slug)")
      .neq("id", product.id)
      .order("created_at", { ascending: false })
      .limit(4);

    if (product.collection_id) {
      relQuery = relQuery.eq("collection_id", product.collection_id);
    }
    const { data: related } = await relQuery;
    let relatedList = (related ?? []) as unknown as ProductWithCollection[];

    if (relatedList.length < 4) {
      const excludeIds = [product.id, ...relatedList.map((r) => r.id)];
      const { data: extra } = await supabase
        .from("products")
        .select("*, collection:collections(id, name, slug)")
        .not("id", "in", `(${excludeIds.join(",")})`)
        .order("created_at", { ascending: false })
        .limit(4 - relatedList.length);
      relatedList = [...relatedList, ...((extra ?? []) as unknown as ProductWithCollection[])];
    }

    return {
      product: product as unknown as ProductWithCollection,
      related: relatedList,
    };
  });

const placeOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name").max(120),
  customerPhone: z.string().trim().min(7, "Please enter a valid phone number").max(30),
  deliveryAddress: z.string().trim().min(4, "Please enter your delivery address").max(300),
  city: z.string().trim().min(2, "Please select or enter your city").max(80),
  paymentMethod: z.enum(["cod", "esewa", "khalti", "whatsapp"]),
  notes: z.string().max(400).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        size: z.string().min(1).max(20),
        color: z.string().max(40).optional(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1, "Your bag is empty"),
});

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof placeOrderSchema>) => placeOrderSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.paymentMethod === "esewa" || data.paymentMethod === "khalti") {
      throw new Error("eSewa and Khalti gateway integration is not yet active. Please select Cash on Delivery or WhatsApp.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));

    const { data: products, error: prodError } = await supabaseAdmin
      .from("products")
      .select("id, name, price_npr, is_sold_out, images")
      .in("id", productIds);

    if (prodError) throw new Error(prodError.message);
    const productMap = new Map((products ?? []).map((p) => [p.id, p]));

    const verifiedItems: Array<{
      productId: string;
      name: string;
      size: string;
      color: string;
      quantity: number;
      unitPriceNpr: number;
      lineTotalNpr: number;
      image: string;
    }> = [];

    let subtotalNpr = 0;
    for (const item of data.items) {
      const prod = productMap.get(item.productId);
      if (!prod) throw new Error("One or more items in your bag are no longer available.");
      if (prod.is_sold_out) throw new Error(`${prod.name} is currently sold out.`);
      const lineTotal = prod.price_npr * item.quantity;
      subtotalNpr += lineTotal;
      verifiedItems.push({
        productId: prod.id,
        name: prod.name,
        size: item.size,
        color: item.color ?? "",
        quantity: item.quantity,
        unitPriceNpr: prod.price_npr,
        lineTotalNpr: lineTotal,
        image: prod.images[0] ?? "",
      });
    }

    const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
    const orderNumber = `MW-${suffix}`;

    const { data: created, error: insertError } = await supabaseAdmin
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: data.customerName,
        customer_phone: data.customerPhone,
        delivery_address: data.deliveryAddress,
        city: data.city,
        payment_method: data.paymentMethod,
        payment_status: data.paymentMethod === "cod" ? "Cash on Delivery" : "Pending Confirmation",
        status: "Pending",
        items: verifiedItems as unknown as Json,
        subtotal_npr: subtotalNpr,
        total_npr: subtotalNpr,
        notes: data.notes ?? "",
      })
      .select("order_number, total_npr, created_at")
      .single();

    if (insertError) throw new Error(insertError.message);

    return {
      orderNumber: created.order_number,
      totalNpr: created.total_npr,
      createdAt: created.created_at,
      items: verifiedItems,
    };
  });

// ---------------- Admin Protected Server Functions ----------------

async function assertAdmin(
  supabase: Parameters<Parameters<typeof requireSupabaseAuth.server>[0]>[0] extends never
    ? never
    : { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null; error: { message: string } | null }> },
  userId: string,
) {
  const { data: isAdmin, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || !isAdmin) {
    throw new Error("Admin access required");
  }
}

export const checkAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return {
      isAdmin: Boolean(isAdmin),
      userId: context.userId,
    };
  });

export const adminListOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const adminUpdateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { orderId: string; status: "Pending" | "Confirmed" | "Shipped" | "Delivered" }) =>
    z
      .object({
        orderId: z.string().uuid(),
        status: z.enum(["Pending", "Confirmed", "Shipped", "Delivered"]),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("orders")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.orderId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const productUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000),
  price_npr: z.number().int().min(0).max(500000),
  collection_id: z.string().uuid().nullable(),
  images: z.array(z.string().min(1)).max(10),
  sizes: z.array(z.string().min(1)).min(1),
  colors: z.array(z.string().min(1)),
  is_new_arrival: z.boolean(),
  is_featured: z.boolean(),
  is_sold_out: z.boolean(),
  stock_quantity: z.number().int().min(0).max(10000),
});

export const adminUpsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof productUpsertSchema>) => productUpsertSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const payload = {
      name: data.name,
      slug: data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, ""),
      description: data.description,
      price_npr: data.price_npr,
      collection_id: data.collection_id,
      images: data.images,
      sizes: data.sizes,
      colors: data.colors,
      is_new_arrival: data.is_new_arrival,
      is_featured: data.is_featured,
      is_sold_out: data.is_sold_out,
      stock_quantity: data.stock_quantity,
      updated_at: new Date().toISOString(),
    };

    if (data.id) {
      const { error } = await context.supabase.from("products").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true, id: data.id };
    }

    const { data: inserted, error } = await context.supabase
      .from("products")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { ok: true, id: inserted.id };
  });

export const adminDeleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const collectionCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500),
  image_url: z.string().trim().max(500),
});

export const adminCreateCollection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: z.infer<typeof collectionCreateSchema>) =>
    collectionCreateSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("collections").insert({
      name: data.name,
      slug: data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, ""),
      description: data.description,
      image_url: data.image_url,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteCollection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("collections").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });