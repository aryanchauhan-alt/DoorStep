"use client";

import { motion } from "framer-motion";
import { CheckCircle, Clock, TrendingUp, User, MapPin, IndianRupee } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import { getAccessToken, getFirstName, getRole } from "@/lib/auth";

interface Booking {
    id: string;
    status: string;
    scheduledStart: string;
    initialPrice: number;
    finalPrice: number | null;
    serviceTitle: string;
    customerName: string;
    serviceAddressLine: string;
    serviceCity: string;
}

interface ApiPage {
    content: Booking[];
}

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};
const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

function formatDate(dt: string) {
    const d = new Date(dt);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
function formatTime(dt: string) {
    const d = new Date(dt);
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
function formatPrice(price: number) {
    return `₹${Number(price).toLocaleString("en-IN")}`;
}

export default function ProviderDashboard() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const upcoming = bookings.filter((b) => ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(b.status));
    const completed = bookings.filter((b) => b.status === "COMPLETED");
    const weeklyEarnings = completed.reduce((sum, b) => sum + (b.finalPrice ?? b.initialPrice), 0);

    useEffect(() => {
        const token = getAccessToken();
        const role = getRole();
        if (!token || role !== "PROVIDER") {
            router.push("/login");
            return;
        }
        setName(getFirstName() || "Provider");

        fetchApi<ApiPage>("/v1/bookings/provider?size=50", { method: "GET", token })
            .then((page) => setBookings(page.content || []))
            .catch((err) => setError(err.message || "Failed to load jobs"))
            .finally(() => setLoading(false));
    }, [router]);

    const updateStatus = async (bookingId: string, action: "confirm" | "start" | "complete") => {
        const token = getAccessToken();
        if (!token) return;
        try {
            await fetchApi(`/v1/bookings/${bookingId}/${action}`, { method: "POST", token });
            // Refresh
            const page = await fetchApi<ApiPage>("/v1/bookings/provider?size=50", { method: "GET", token });
            setBookings(page.content || []);
        } catch (err: unknown) {
            alert(err instanceof Error ? err.message : "Action failed");
        }
    };

    return (
        <div className="min-h-screen bg-black text-white selection:bg-white/30">
            <Navbar />

            <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
                >
                    <div>
                        <h1 className="text-3xl md:text-5xl font-medium tracking-tighter mb-2">Provider Portal</h1>
                        <p className="text-white/50 text-lg">
                            {loading ? "Loading…" : `Good morning, ${name}. You have ${upcoming.length} job${upcoming.length !== 1 ? "s" : ""} upcoming.`}
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 text-green-400 text-sm font-medium border border-green-500/20">
                            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            Accepting Jobs
                        </div>
                    </div>
                </motion.div>

                {/* Stats */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
                >
                    <motion.div variants={item} className="glass p-6 rounded-3xl">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                                <IndianRupee className="w-6 h-6" />
                            </div>
                            <TrendingUp className="w-5 h-5 text-green-400" />
                        </div>
                        <p className="text-white/50 font-medium mb-1">Total Earnings</p>
                        <h3 className="text-4xl font-medium">{formatPrice(weeklyEarnings)}</h3>
                    </motion.div>

                    <motion.div variants={item} className="glass p-6 rounded-3xl">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                                <CheckCircle className="w-6 h-6" />
                            </div>
                        </div>
                        <p className="text-white/50 font-medium mb-1">Completed Jobs</p>
                        <h3 className="text-4xl font-medium">{completed.length}</h3>
                    </motion.div>

                    <motion.div variants={item} className="glass p-6 rounded-3xl border border-white/20">
                        <div className="flex flex-col h-full justify-between">
                            <div>
                                <p className="text-white/50 font-medium mb-2">Upcoming Jobs</p>
                                <h3 className="text-4xl font-medium">{upcoming.length}</h3>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>

                {error && <div className="glass p-4 rounded-2xl text-red-400 mb-8">{error}</div>}

                {/* Jobs */}
                <div className="flex flex-col lg:flex-row gap-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                        className="flex-1 space-y-6"
                    >
                        <h2 className="text-2xl font-medium tracking-tight">Upcoming Jobs</h2>

                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2].map((i) => (
                                    <div key={i} className="glass p-6 rounded-2xl animate-pulse">
                                        <div className="h-6 bg-white/10 rounded w-1/2 mb-3" />
                                        <div className="h-4 bg-white/10 rounded w-1/3" />
                                    </div>
                                ))}
                            </div>
                        ) : upcoming.length === 0 ? (
                            <div className="glass p-8 rounded-2xl text-center text-white/40">
                                No upcoming jobs yet. Your bookings will appear here.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {upcoming.map((job) => (
                                    <div key={job.id} className="glass p-6 rounded-2xl flex flex-col md:flex-row justify-between gap-6 hover:bg-white/5 transition-colors">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-xl font-medium">{job.serviceTitle}</h3>
                                                <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium">{job.status.replace("_", " ")}</span>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-white/60">
                                                <span className="flex items-center gap-2"><User className="w-4 h-4" /> {job.customerName}</span>
                                                <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> {formatDate(job.scheduledStart)}, {formatTime(job.scheduledStart)}</span>
                                                <span className="flex items-center gap-2 sm:col-span-2"><MapPin className="w-4 h-4 text-white/40" /> {job.serviceAddressLine}, {job.serviceCity}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col justify-between items-start md:items-end gap-4">
                                            <div className="text-2xl font-medium">{formatPrice(job.initialPrice)} <span className="text-sm text-white/40 block md:inline">Est.</span></div>
                                            <div className="flex gap-3 w-full md:w-auto">
                                                {job.status === "PENDING" && (
                                                    <button
                                                        onClick={() => updateStatus(job.id, "confirm")}
                                                        className="flex-1 md:flex-none px-6 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors"
                                                    >
                                                        Accept
                                                    </button>
                                                )}
                                                {job.status === "CONFIRMED" && (
                                                    <button
                                                        onClick={() => updateStatus(job.id, "start")}
                                                        className="flex-1 md:flex-none px-6 py-2.5 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors"
                                                    >
                                                        Start Job
                                                    </button>
                                                )}
                                                {job.status === "IN_PROGRESS" && (
                                                    <button
                                                        onClick={() => updateStatus(job.id, "complete")}
                                                        className="flex-1 md:flex-none px-6 py-2.5 rounded-full bg-green-500 text-white text-sm font-medium hover:bg-green-400 transition-colors"
                                                    >
                                                        Mark Complete
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    <motion.aside
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                        className="w-full lg:w-80 flex-shrink-0"
                    >
                        <div className="glass p-6 rounded-3xl sticky top-24">
                            <h2 className="text-xl font-medium mb-6">Quick Actions</h2>
                            <div className="space-y-3">
                                <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                                    <span className="font-medium">Update Availability</span>
                                    <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">→</span>
                                </button>
                                <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                                    <span className="font-medium">Withdraw Earnings</span>
                                    <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">→</span>
                                </button>
                                <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                                    <span className="font-medium">Service Categories</span>
                                    <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">→</span>
                                </button>
                            </div>
                        </div>
                    </motion.aside>
                </div>
            </main>
        </div>
    );
}

