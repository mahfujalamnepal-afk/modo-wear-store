export const BRAND = {
  name: "MODO WEAR",
  slogan: "Wear Your Identity.",
  currencyCode: "NPR",
  currencySymbol: "Rs.",
  country: "Nepal",
  whatsappNumber: "+9779768770011",
  instagramUrl: "https://www.instagram.com/modowear_nep?fqnt=NjF6NjMya2tkZ2p2&utm_source=qr",
  instagramHandle: "@modowear_nep",
  email: "hello@modowear.np",
  location: "Kathmandu, Nepal",
  deliveryCities: [
    "Kathmandu",
    "Lalitpur",
    "Bhaktapur",
    "Pokhara",
    "Biratnagar",
    "Birgunj",
    "Butwal",
    "Dharan",
    "Chitwan",
    "Other (Nepal)",
  ],
} as const;

export type PaymentMethod = "cod" | "esewa" | "khalti" | "whatsapp";

export const PAYMENT_METHODS: Array<{
  id: PaymentMethod;
  label: string;
  description: string;
  available: boolean;
}> = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in NPR when your order arrives at your doorstep.",
    available: true,
  },
  {
    id: "esewa",
    label: "eSewa",
    description: "Digital wallet checkout — gateway integration ready.",
    available: false,
  },
  {
    id: "khalti",
    label: "Khalti",
    description: "Instant NPR wallet payment — gateway integration ready.",
    available: false,
  },
];

export function formatNpr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${BRAND.currencySymbol} ${safe.toLocaleString("en-NP")}`;
}

export interface WhatsAppOrderItem {
  name: string;
  size: string;
  color?: string;
  quantity: number;
  priceNpr: number;
}

export interface WhatsAppCustomerDetails {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  orderNumber?: string;
}

export function buildWhatsAppOrderMessage(
  items: WhatsAppOrderItem[],
  totalNpr: number,
  customer?: WhatsAppCustomerDetails,
): string {
  const lines: string[] = [`Hello ${BRAND.name}, I would like to place an order:`];

  if (customer?.orderNumber) {
    lines.push(`Order Ref: ${customer.orderNumber}`);
  }

  lines.push("");
  items.forEach((item, index) => {
    const colorPart = item.color ? ` | Color: ${item.color}` : "";
    lines.push(
      `${index + 1}. ${item.name} — Size: ${item.size}${colorPart} × ${item.quantity} (${formatNpr(item.priceNpr * item.quantity)})`,
    );
  });

  lines.push("");
  lines.push(`Total Amount: ${formatNpr(totalNpr)}`);

  if (customer?.name || customer?.phone || customer?.address || customer?.city) {
    lines.push("");
    lines.push("Customer Details:");
    if (customer.name) lines.push(`Name: ${customer.name}`);
    if (customer.phone) lines.push(`Phone: ${customer.phone}`);
    if (customer.address) lines.push(`Address: ${customer.address}`);
    if (customer.city) lines.push(`City: ${customer.city}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppOrderUrl(
  items: WhatsAppOrderItem[],
  totalNpr: number,
  customer?: WhatsAppCustomerDetails,
): string {
  const digits = BRAND.whatsappNumber.replace(/[^\d]/g, "");
  const text = buildWhatsAppOrderMessage(items, totalNpr, customer);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}