"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { getAccessToken, getRole } from "@/lib/auth";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Booking {
  id: string;
  status: string;
  serviceTitle: string;
  providerName: string;
  scheduledStart: string;
  scheduledEnd: string;
  finalPrice: number;
  initialPrice: number;
  serviceCity: string;
  serviceAddressLine: string;
}

interface PagedResponse {
  content: Booking[];
  totalPages: number;
  totalElements: number;
  number: number;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-500/20 text-yellow-300",
  CONFIRMED: "bg-blue-500/20 text-blue-300",
  IN_PROGRESS: "bg-purple-500/20 text-purple-300",
  COMPLETED: "bg-green-500/20 text-green-300",
  CANCELLED: "bg-red-500/20 text-red-300",
};

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const isProvider = getRole() === "PROVIDER";

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.push("/login");
      return;
    }
    const endpoint = isProvider
      ? `/v1/bookings/provider?page=${page}&size=10`
      : `/v1/bookings?page=${page}&size=10`;

    fetchApi<PagedResponse>(endpoint, { method: "GET", token })
      .then((data) => {
        setBookings(data.content);
        setTotalPages(data.totalPages);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, isProvider, router]);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 pt-28 pb-16">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold tracking-tighter mb-8"
        >
          {isProvider ? "My Jobs" : "My Bookings"}
        </motion.h1>

        {loading && (
          <p className="text-white/50 text-center py-20">Loading…</p>
        )}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300">
            {error}
          </div>
        )}
        {!loading && bookings.length === 0 && (
          <div className="text-center py-20 text-white/40">
            <p className="text-xl mb-4">No bookings yet</p>
            <Link href="/services" className="text-white hover:underline">
              Browse Services →
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {bookings.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-6 flex items-start justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-lg">{b.serviceTitle}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      STATUS_COLORS[b.status] ?? "bg-white/10 text-white/50"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <p className="text-white/60 text-sm">
                  {isProvider ? `Customer booking` : `Provider: ${b.providerName}`}
                </p>
                <p className="text-white/50 text-sm mt-1">
                  {new Date(b.scheduledStart).toLocaleString()} — {new Date(b.scheduledEnd).toLocaleTimeString()}
                </p>
                {b.serviceAddressLine && (
                  <p className="text-white/40 text-xs mt-1">
                    {b.serviceAddressLine}, {b.serviceCity}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <p className="text-xl font-bold">
                  ₹{(b.finalPrice ?? b.initialPrice).toLocaleString()}
                </p>
                {b.status === "PENDING" && !isProvider && (
                  <Link
                    href={`/payment/${b.id}`}
                    className="mt-2 block text-xs px-3 py-1.5 rounded-full bg-white text-black font-medium hover:bg-neutral-200 transition-colors text-center"
                  >
                    Pay Now
                  </Link>
                )}
                {b.status === "COMPLETED" && !isProvider && (
                  <Link
                    href={`/review/${b.id}`}
                    className="mt-2 block text-xs px-3 py-1.5 rounded-full border border-white/20 text-white/70 hover:text-white transition-colors text-center"
                  >
                    Leave Review
                  </Link>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-4 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-4 py-2 rounded-full border border-white/20 text-white/70 hover:text-white disabled:opacity-30 transition-colors"
            >
              Previous
            </button>
            <span className="self-center text-white/50">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="px-4 py-2 rounded-full border border-white/20 text-white/70 hover:text-white disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
