import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { enroll } from "@/lib/db/enrollments";
import { recordOrder } from "@/lib/db/orders";
import { setSubscriptionStatusByStripeId, upsertSubscription } from "@/lib/db/subscriptions";

/**
 * Fulfillment lives here, not in the browser after the redirect: a signed
 * event from Stripe is the only trustworthy signal that money changed
 * hands. Every handler is idempotent, because Stripe retries.
 *
 * Requires STRIPE_WEBHOOK_SECRET as well as STRIPE_SECRET_KEY. Subscribe
 * the endpoint to: checkout.session.completed,
 * customer.subscription.updated, customer.subscription.deleted.
 * Not exercised against a real Stripe account in this environment — run
 * `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and
 * make one test purchase of each kind before launch.
 */
export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "webhook_secret_missing" }, { status: 503 });
  }

  const stripe = getStripe()!;
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature!, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: "invalid_signature", message: (err as Error).message },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const metadata = session.metadata ?? {};
    const totalUsd = (session.amount_total ?? 0) / 100;

    if (metadata.type === "module" && metadata.moduleSlug && metadata.userId) {
      await enroll(metadata.userId, metadata.moduleSlug);
    } else if (metadata.type === "bundle" && metadata.moduleSlugs && metadata.userId) {
      for (const slug of metadata.moduleSlugs.split(",")) await enroll(metadata.userId, slug);
    } else if (metadata.type === "all-access" && metadata.userId) {
      await upsertSubscription({
        userId: metadata.userId,
        stripeSubscriptionId: typeof session.subscription === "string" ? session.subscription : null,
        plan: metadata.plan === "monthly" ? "monthly" : "paid-in-full",
        status: "active",
      });
    } else if (metadata.type === "cart") {
      await recordOrder({
        userId: metadata.userId || null,
        stripeSessionId: session.id,
        items: metadata.items ? JSON.parse(metadata.items) : [],
        totalUsd,
      });
    } else if (metadata.type === "seminar" && metadata.eventTitle) {
      await recordOrder({
        userId: metadata.userId || null,
        stripeSessionId: session.id,
        items: [{ name: metadata.eventTitle, quantity: 1, priceUsd: totalUsd }],
        totalUsd,
      });
    }
  } else if (
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const subscription = event.data.object as Stripe.Subscription;
    const periodEnd = subscription.items.data[0]?.current_period_end;
    await setSubscriptionStatusByStripeId(
      subscription.id,
      subscription.status,
      periodEnd ? new Date(periodEnd * 1000) : null,
    );
  }

  return NextResponse.json({ received: true });
}
