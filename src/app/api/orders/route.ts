import { NextResponse } from "next/server";
import Stripe from "stripe";

// Initialize the Stripe SDK with your secret environmental key token
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-01-27" as any, // Standard stable API layout configuration
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items, email } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
    }

    // 1. Transform your cart items array into strict Stripe line items formats
    // CRITICAL: Stripe processes currency metrics inside basic integers as CENTS ($1.00 = 100)
    const lineItems = items.map((item: any) => {
      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name || "Artisan Treasure",
            images: typeof item.image === "string" && item.image.startsWith("http") ? [item.image] : [],
          },
          unit_amount: Math.round((Number(item.price) || 0) * 100),
        },
        quantity: Number(item.quantity) || 1,
      };
    });

    // 2. Request Stripe to create a secure, cloud-hosted Checkout Session portal link
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      customer_email: email || undefined,
      success_url: `${req.headers.get("origin")}/cart?orderId=success`, // Takes them back on success
      cancel_url: `${req.headers.get("origin")}/cart`, // Takes them back if they cancel
    });

    // 3. Respond back to your front-end CartPage component with the live payload links
    return NextResponse.json({
      id: session.id,
      checkoutUrl: session.url, // 👈 This is parsed by window.location.href
    });
  } catch (error: any) {
    console.error("Next.js Stripe Backend Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Execution Failure" },
      { status: 500 }
    );
  }
}