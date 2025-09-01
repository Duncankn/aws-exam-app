// src/components/PurchaseButton.tsx
"use client";

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

// Load the Stripe.js script
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

export default function PurchaseButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handlePurchase = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session.');
      }

      const { url } = await response.json();
      // Redirect the user to the Stripe Checkout page
      window.location.href = url;

    } catch (error) {
      console.error(error);
      alert('An error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handlePurchase}
      disabled={isLoading}
      className="bg-green-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-green-700 disabled:bg-gray-400 w-full max-w-xs"
    >
      {isLoading ? 'Processing...' : 'Get Lifetime Access for $9.99'}
    </button>
  );
}