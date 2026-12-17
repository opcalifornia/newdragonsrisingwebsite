import { NextResponse } from "next/server";
import * as z from "zod";
import type Stripe from "stripe";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { getProductBySlug } from "@/lib/data/products";
import { getModuleBySlug } from "@/lib/data/modules";
import { getEventBySlug, isPast } from "@/lib/data/events";
import { allAccess, getBundleBySlug } from "@/lib/data/academy";
import { flatShippingRateUsd, freeShippingThresholdUsd } from "@/lib/site-config";
import { getOptionalSession } from "@/lib/auth/dal";

const RequestSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("cart"),
    items: z
      .array(
        z.object({
          slug: z.string(),
          variant: z.string().optional(),
          quantity: z.number().int().min(1).max(50),
        }),
      )
      .min(1),
  }),
  z.object({ type: z.literal("module"), moduleSlug: z.string() }),
  z.object({ type: z.literal("bundle"), bundleSlug: z.string() }),
  z.object({ type: z.literal("all-access"), plan: z.enum(["monthly", "paid-in-full"]) }),
  z.object({ type: z.literal("seminar"), eventSlug: z.string() }),
]);

type LineItem = Stripe.Checkout.SessionCreateParams.LineItem;

const line = (name: string, usd: number, quantity = 1): LineItem => ({
  price_data: { currency: "usd", product_data: { name }, unit_amount: Math.round(usd * 100) },
  quantity,
});

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/**
 * Creates a Stripe Checkout Session and returns its URL. Prices are always
 * resolved here from the trusted catalog (src/lib/data/*) — a request
 * names what to buy and never dictates its own price.
 *
 * Returns 503 when Stripe isn't configured so the client can say "payment
 * not connected" instead of showing an opaque error.
 */
export async function POST(request: Request) {
  if (!isStripeConfigured()) return fail("not_configured", 503);

  const stripe = getStripe()!;
  const parsed = RequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("invalid_request", 400);
  const input = parsed.data;

  const session = await getOptionalSession();
  // From the request, not siteConfig.url: redirects land back on whatever
  // is actually serving — localhost, a preview URL, or production.
  const baseUrl = new URL(request.url).origin;

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    cancel_url: `${baseUrl}/cart`,
  };
  let successPath: string;

  if (input.type === "module") {
    const m = getModuleBySlug(input.moduleSlug);
    if (!m) return fail("unknown_module", 404);
    if (!session) return fail("auth_required", 401);
    params.line_items = [line(m.title, m.priceUsd)];
    params.metadata = { type: "module", moduleSlug: m.slug, userId: session.userId };
    params.cancel_url = `${baseUrl}/modules/${m.slug}`;
    successPath = `/modules/${m.slug}`;
  } else if (input.type === "bundle") {
    const bundle = getBundleBySlug(input.bundleSlug);
    if (!bundle) return fail("unknown_bundle", 404);
    if (!session) return fail("auth_required", 401);
    params.line_items = [line(`${bundle.title} (bundle)`, bundle.priceUsd)];
    params.metadata = {
      type: "bundle",
      bundleSlug: bundle.slug,
      moduleSlugs: bundle.moduleSlugs.join(","),
      userId: session.userId,
    };
    params.cancel_url = `${baseUrl}/academy`;
    successPath = "/account";
  } else if (input.type === "all-access") {
    if (!session) return fail("auth_required", 401);
    params.cancel_url = `${baseUrl}/academy`;
    successPath = "/account";
    if (input.plan === "monthly") {
      // A recurring charge needs a Price object created in the Stripe dashboard.
      const priceId = process.env.STRIPE_PRICE_ALL_ACCESS_MONTHLY;
      if (allAccess.monthlyUsd === null || !priceId) return fail("plan_unavailable", 404);
      params.mode = "subscription";
      params.line_items = [{ price: priceId, quantity: 1 }];
      params.metadata = { type: "all-access", plan: "monthly", userId: session.userId };
      params.subscription_data = { metadata: { userId: session.userId } };
    } else {
      if (allAccess.paidInFullUsd === null) return fail("plan_unavailable", 404);
      params.line_items = [line("Mestizo Method Academy — all-access, paid in full", allAccess.paidInFullUsd)];
      params.metadata = { type: "all-access", plan: "paid-in-full", userId: session.userId };
    }
  } else if (input.type === "seminar") {
    const event = getEventBySlug(input.eventSlug);
    if (!event) return fail("unknown_event", 404);
    if (isPast(event)) return fail("event_concluded", 400);
    params.line_items = [line(event.title, event.priceUsd)];
    params.metadata = {
      type: "seminar",
      eventSlug: event.slug,
      eventTitle: event.title,
      userId: session?.userId ?? "",
    };
    params.cancel_url = `${baseUrl}/seminars/${event.slug}`;
    successPath = `/seminars/${event.slug}`;
  } else {
    const resolved = [];
    for (const item of input.items) {
      const product = getProductBySlug(item.slug);
      if (!product) return fail("unknown_product", 404);
      resolved.push({ product, item });
    }
    // Digital goods are delivered to an account, so buying one needs a login.
    if (resolved.some(({ product }) => product.kind === "digital") && !session) {
      return fail("auth_required", 401);
    }

    params.line_items = resolved.map(({ product, item }) =>
      line(item.variant ? `${product.name} (${item.variant})` : product.name, product.priceUsd, item.quantity),
    );
    params.metadata = {
      type: "cart",
      userId: session?.userId ?? "",
      items: JSON.stringify(
        resolved.map(({ product, item }) => ({
          slug: product.slug,
          name: product.name,
          variant: item.variant ?? null,
          quantity: item.quantity,
          priceUsd: product.priceUsd,
        })),
      ),
    };

    if (resolved.some(({ product }) => product.kind === "physical")) {
      const subtotal = resolved.reduce((sum, { product, item }) => sum + product.priceUsd * item.quantity, 0);
      const free = freeShippingThresholdUsd !== null && subtotal >= freeShippingThresholdUsd;
      // The shipping policy is US-only.
      params.shipping_address_collection = { allowed_countries: ["US"] };
      if (free || flatShippingRateUsd !== null) {
        params.shipping_options = [
          {
            shipping_rate_data: {
              type: "fixed_amount",
              display_name: free ? "Free shipping" : "Standard shipping",
              fixed_amount: { amount: free ? 0 : Math.round(flatShippingRateUsd! * 100), currency: "usd" },
            },
          },
        ];
      }
    }
    successPath = "/checkout/success";
  }

  params.success_url = `${baseUrl}${successPath}?session_id={CHECKOUT_SESSION_ID}`;
  const checkoutSession = await stripe.checkout.sessions.create(params);
  return NextResponse.json({ url: checkoutSession.url });
}
