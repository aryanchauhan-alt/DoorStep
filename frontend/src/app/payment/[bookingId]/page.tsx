"use client";

import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fetchApi } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface RazorpayOrderResponse {
  razorpayOrderId: string;
  amount: number;        // in paise
  currency: string;
  bookingId: string;
  businessName: string;
}

export default function PaymentPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<RazorpayOrderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(false);
  const scriptLoaded = useRef(false);

  useEffect(() => {
    // Load Razorpay checkout script
    if (!scriptLoaded.current) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
      scriptLoaded.current = true;
    }

    const token = getAccessToken();
    if (!token) { router.push("/login"); return; }

    fetchApi<RazorpayOrderResponse>(`/v1/payments/order/${bookingId}`, {
      method: "POST",
      token,
    })
      .then(setOrder)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [bookingId, router]);

  const handlePay = async () => {
    if (!order) return;
    const token = getAccessToken();
    setPaying(true);

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "rzp_test_placeholder",
      amount: order.amount,
      currency: order.currency,
      name: "UrbanCompany",
      description: `Booking ${order.bookingId}`,
      order_id: order.razorpayOrderId,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      handler: async (response: any) => {
        try {
          await fetchApi("/v1/payments/verify", {
            method: "POST",
            token: token ?? undefined,
            body: {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              bookingId: order.bookingId,
            },
          });
          setSuccess(true);
          setTimeout(() => router.push("/my-bookings"), 2500);
        } catch (e: unknown) {
          setError(e instanceof Error ? e.message : "Payment verification failed");
        }
      },
      prefill: {},
      theme: { color: "#ffffff" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
    setPaying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-white/50">Loading payment details…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="glass p-10 rounded-3xl text-center">
          {success ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
              <p className="text-white/50">Redirecting to your bookings…</p>
            </motion.div>
          ) : (
            <>
              <h1 className="text-3xl font-bold tracking-tighter mb-2">Complete Payment</h1>
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
                  {error}
                </div>
              )}
              {order && (
                <div className="mb-8">
                  <p className="text-white/50 mb-2">Amount to pay</p>
                  <p className="text-5xl font-bold">
                    ₹{(order.amount / 100).toLocaleString()}
                  </p>
                  <p className="text-white/40 text-sm mt-2">Booking #{order.bookingId.slice(-8)}</p>
                </div>
              )}
              <button
                onClick={handlePay}
                disabled={!order || paying}
                className="w-full py-4 rounded-xl bg-white text-black font-bold text-lg hover:bg-neutral-200 transition-colors disabled:opacity-50"
              >
                {paying ? "Opening Razorpay…" : "Pay Now"}
              </button>
              <p className="mt-4 text-white/30 text-xs">Powered by Razorpay • 100% Secure</p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
