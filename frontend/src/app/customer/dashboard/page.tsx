"use client";

import { motion } from "framer-motion";
import { Calendar, Clock, CheckCircle, User, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import { getAccessToken, getFirstName, getRole } from "@/lib/auth";

interface Booking {
    id: string;
    status: string;
    scheduledStart: string;
    scheduledEnd: string;
    initialPrice: number;
    finalPrice: number | null;
    serviceTitle: string;
    providerName: string;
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

const STATUS_UPCOMING = ["PENDING", "CONFIRMED", "IN_PROGRESS"];
const STATUS_PAST = ["COMPLETED", "CANCELLED"];

function formatDate(dt: string) {
    const d = new Date(dt);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function formatTime(dt: string) {
    const d = new Date(dt);
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
function formatPrice(price: number) {
    return `₹${Number(price).toLocaleString("en-IN")}`;
}

export default function CustomerDashboard() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [upcoming, setUpcoming] = useState<Booking[]>([]);
    const [past, setPast] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = getAccessToken();
        const role = getRole();
        if (!token || role !== "CUSTOMER") {
            router.push("/login");
            return;
        }
        setName(getFirstName() || "there");

        fetchApi<ApiPage>("/v1/bookings?size=50", { method: "GET", token })
            .then((page) => {
                const all = page.content || [];
                setUpcoming(all.filter((b) => STATUS_UPCOMING.includes(b.status)));
                setPast(all.filter((b) => STATUS_PAST.includes(b.status)));
            })
            .catch((err) => setError(err.message || "Failed to load bookings"))
            .finally(() => setLoading(false));
    }, [router]);

    return (
        <div className="min-h-screen bg-black text-white selection:bg-white/30">
            <Navbar />

            <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">

                {/* Sidebar */}
                <motion.aside
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full md:w-64 flex-shrink-0 space-y-2"
                >
                    <div className="glass p-6 rounded-2xl mb-6 flex flex-col items-center text-center">
                        <div className="w-20 h-20 bg-white/10 rounded-full mb-4 flex items-center justify-center">
                            <User className="w-8 h-8 text-white/60" />
                        </div>
                        <h2 className="text-xl font-medium">{name}</h2>
                        <p className="text-white/40 text-sm">Customer</p>
                    </div>

                    <nav className="space-y-2">
                        <button className="w-full text-left px-4 py-3 bg-white text-black rounded-xl font-medium transition-colors">
                            My Bookings
                        </button>
                        <Link href="/services" className="w-full block text-left px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 rounded-xl font-medium transition-colors">
                            Book a Service
                        </Link>
                        <button className="w-full text-left px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 rounded-xl font-medium transition-colors">
                            Payment Methods
                        </button>
                        <button className="w-full text-left px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 rounded-xl font-medium transition-colors">
                            Settings
                        </button>
                    </nav>
                </motion.aside>

                {/* Main content */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="flex-1 space-y-10"
                >
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="glass p-6 rounded-2xl animate-pulse">
                                    <div className="h-4 bg-white/10 rounded w-1/4 mb-3" />
                                    <div className="h-6 bg-white/10 rounded w-1/2 mb-2" />
                                    <div className="h-4 bg-white/10 rounded w-1/3" />
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="glass p-6 rounded-2xl text-red-400">{error}</div>
                    ) : (
                        <>
                            <section>
                                <h2 className="text-2xl font-medium tracking-tight mb-6">Upcoming Bookings</h2>
                                {upcoming.length === 0 ? (
                                    <div className="glass p-8 rounded-2xl text-center text-white/40">
                                        <p className="mb-4">No upcoming bookings yet.</p>
                                        <Link href="/services" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-sm font-medium">
                                            Browse Services <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4">
                                        {upcoming.map((booking) => (
                                            <motion.div
                                                key={booking.id}
                                                variants={item}
                                                className="glass p-6 rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-4 border-l-4 border-l-white"
                                            >
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xs font-semibold px-2.5 py-1 bg-white/10 rounded-full truncate max-w-[120px]">{booking.id.slice(0, 8).toUpperCase()}</span>
                                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${booking.status === "CONFIRMED" ? "bg-green-500/20 text-green-400" : booking.status === "IN_PROGRESS" ? "bg-blue-500/20 text-blue-400" : "bg-yellow-500/20 text-yellow-500"}`}>
                                                            {booking.status.replace("_", " ")}
                                                        </span>
                                                    </div>
                                                    <h3 className="text-xl font-medium">{booking.serviceTitle}</h3>
                                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-white/60">
                                                        <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {formatDate(booking.scheduledStart)}</span>
                                                        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {formatTime(booking.scheduledStart)}</span>
                                                        {booking.providerName && (
                                                            <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> {booking.providerName}</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-start md:items-end gap-2">
                                                    <span className="text-xl font-medium">{formatPrice(booking.initialPrice)}</span>
                                                    <div className="flex gap-2">
                                                        <button className="px-4 py-2 rounded-full border border-white/20 text-sm font-medium hover:bg-white/10 transition-colors">
                                                            Reschedule
                                                        </button>
                                                        {booking.status === "CONFIRMED" && (
                                                            <Link href={`/payment/${booking.id}`} className="px-4 py-2 rounded-full bg-white text-black text-sm font-medium hover:bg-neutral-200 transition-colors">
                                                                Pay Now
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section>
                                <h2 className="text-2xl font-medium tracking-tight mb-6">Past Bookings</h2>
                                {past.length === 0 ? (
                                    <div className="glass p-6 rounded-2xl text-center text-white/40 text-sm">No past bookings.</div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4">
                                        {past.map((booking) => (
                                            <motion.div
                                                key={booking.id}
                                                variants={item}
                                                className="glass p-5 rounded-2xl flex items-center justify-between opacity-70 hover:opacity-100 transition-opacity"
                                            >
                                                <div>
                                                    <h3 className="text-lg font-medium mb-1">{booking.serviceTitle}</h3>
                                                    <div className="flex items-center gap-4 text-sm text-white/50">
                                                        <span>{formatDate(booking.scheduledStart)}</span>
                                                        {booking.status === "COMPLETED" && (
                                                            <span className="flex items-center gap-1 text-green-400">
                                                                <CheckCircle className="w-3.5 h-3.5" /> Completed
                                                            </span>
                                                        )}
                                                        {booking.status === "CANCELLED" && (
                                                            <span className="text-red-400">Cancelled</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-lg font-medium">{formatPrice(booking.finalPrice ?? booking.initialPrice)}</div>
                                                    <button className="text-sm font-medium text-white/60 hover:text-white underline mt-1">
                                                        View Receipt
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </motion.div>
            </main>
        </div>
    );
}

