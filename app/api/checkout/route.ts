import Stripe from "stripe";
import { NextResponse } from "next/server";

const catalog = {
  1: { name: "Orbit Headset Stand", amount: 2490 },
  2: { name: "Arc Desk Organizer", amount: 1490 },
  3: { name: "Loop Cable Holder", amount: 690 },
  4: { name: "Pixel Controller Dock", amount: 1990 },
  5: { name: "Pebble Planter", amount: 1290 },
  6: { name: "Flex Fidget", amount: 890 },
} as const;

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || !secretKey.startsWith("sk_test_")) {
    return NextResponse.json(
      { error: "Der Checkout ist noch nicht freigeschaltet. Die Zahlungsdaten müssen zuerst von einem erwachsenen Shop-Betreiber eingerichtet werden." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
      return NextResponse.json({ error: "Dein Warenkorb ist leer oder ungültig." }, { status: 400 });
    }

    const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    for (const item of body.items) {
      const product = catalog[item.id as keyof typeof catalog];
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return NextResponse.json({ error: "Ein Artikel im Warenkorb ist ungültig." }, { status: 400 });
      }
      line_items.push({
        quantity,
        price_data: {
          currency: "eur",
          unit_amount: product.amount,
          product_data: { name: product.name },
        },
      });
    }

    const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      billing_address_collection: "required",
      shipping_address_collection: { allowed_countries: ["DE"] },
      success_url: `${origin}/?checkout=success`,
      cancel_url: `${origin}/?checkout=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch {
    return NextResponse.json({ error: "Die Zahlung konnte gerade nicht gestartet werden. Bitte versuche es später erneut." }, { status: 500 });
  }
}
