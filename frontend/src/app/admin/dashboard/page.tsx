"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { getAccessToken, getRole } from "@/lib/auth";

interface AdminStats {
  totalUsers: number;
  totalProviders: number;
  totalCustomers: number;
  pendingKycCount: number;
  totalBookings: number;
  bookingsLast30Days: number;
  activeBookings: number;
  totalRevenue: number;
  revenueLast30Days: number;
  totalCommission: number;
  successfulPayments: number;
  failedPayments: number;
}

interface ProviderProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  businessName: string;
  city: string;
  kycStatus: string;
}

interface PagedResponse {
  content: ProviderProfile[];
  totalPages: number;
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="glass rounded-2xl p-6">
      <p className="text-white/50 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
      {sub && <p className="text-white/40 text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pending, setPending] = useState<ProviderProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  useEffect(() => {
    const token = getAccessToken();
    const role = getRole();
    if (!token || role !== "ADMIN") {
      router.push("/");
      return;
    }
    Promise.all([
      fetchApi<AdminStats>("/v1/admin/stats", { method: "GET", token }),
      fetchApi<PagedResponse>("/v1/admin/kyc/pending?page=0&size=20", { method: "GET", token }),
    ])
      .then(([s, p]) => {
        setStats(s);
        setPending(p.content);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [router]);

  const handleKyc = async (id: string, action: "approve" | "reject") => {
    const token = getAccessToken()!;
    try {
      await fetchApi(`/v1/admin/kyc/${id}/${action}`, { method: "POST", token });
      setPending((prev) => prev.filter((p) => p.id !== id));
      setActionMsg(`Provider ${action}d successfully`);
      setTimeout(() => setActionMsg(""), 3000);
    } catch (e: unknown) {
      setActionMsg(e instanceof Error ? e.message : "Action failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-white/50">Loading admin dashboard…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-16">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold tracking-tighter mb-8"
        >
          Admin Dashboard
        </motion.h1>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300">{error}</div>
        )}
        {actionMsg && (
          <div className="mb-4 p-3 rounded-xl bg-green-500/20 border border-green-500/30 text-green-300">{actionMsg}</div>
        )}

        {stats && (
          <>
            <h2 className="text-xl font-semibold text-white/70 mb-4">Platform Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              <StatCard label="Total Users" value={stats.totalUsers} />
              <StatCard label="Providers" value={stats.totalProviders} />
              <StatCard label="Customers" value={stats.totalCustomers} />
              <StatCard label="Pending KYC" value={stats.pendingKycCount} />
              <StatCard label="Total Bookings" value={stats.totalBookings} sub={`${stats.bookingsLast30Days} in last 30 days`} />
              <StatCard label="Active Bookings" value={stats.activeBookings} />
              <StatCard label="Total Revenue" value={`₹${Number(stats.totalRevenue).toLocaleString()}`} sub={`₹${Number(stats.revenueLast30Days).toLocaleString()} last 30 days`} />
              <StatCard label="Commission Earned" value={`₹${Number(stats.totalCommission).toLocaleString()}`} />
            </div>

            <h2 className="text-xl font-semibold text-white/70 mb-4">Pending KYC Approvals</h2>
            {pending.length === 0 ? (
              <p className="text-white/40 py-8 text-center">No pending KYC requests</p>
            ) : (
              <div className="space-y-3">
                {pending.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass rounded-2xl p-5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold">{p.businessName}</p>
                      <p className="text-white/60 text-sm">{p.firstName} {p.lastName} · {p.email}</p>
                      <p className="text-white/40 text-xs">{p.city}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleKyc(p.id, "approve")}
                        className="px-4 py-2 rounded-full bg-green-500/20 text-green-300 border border-green-500/30 hover:bg-green-500/30 text-sm transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleKyc(p.id, "reject")}
                        className="px-4 py-2 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 text-sm transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
