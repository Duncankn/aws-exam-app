// src/app/api/checkout/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import Stripe from 'stripe';

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json({ message: 'You must be logged in.' }, { status: 401 });
    }

    // Get the base URL for constructing success/cancel URLs
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

    // 1. Create a Stripe Checkout Session
    const checkoutSession = await stripe.checkout.sessions.create({
      // The user's email will be pre-filled on the Stripe payment page
      customer_email: session.user.email,

      // The payment method types Stripe should accept
      payment_method_types: ['card'],

      // The mode for this session is a one-time payment
      mode: 'payment',

      // The items the user is purchasing
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID!, // The Price ID from your .env file
          quantity: 1,
        },
      ],

      // URLs to redirect to after payment
      success_url: `${baseUrl}/?payment=success`, // We'll use this query param to show a success message
      cancel_url: `${baseUrl}/?payment=cancelled`,

      // IMPORTANT: Attach metadata to the session
      // This allows us to know which user made the purchase when we get the webhook event
      metadata: {
        userId: session.user.id,
      },
    });

    // 2. Return the session URL to the frontend
    return NextResponse.json({ url: checkoutSession.url });

  } catch (error) {
    console.error("Error creating Stripe checkout session:", error);
    if (error instanceof Stripe.errors.StripeError) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }
}