"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, MapPin, CheckCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { fetchApi } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";

const DEMO_SERVICES: Record<string, { title: string; cat: string; price: string; duration: string }> = {
    "demo-1": { title: "Deep Home Cleaning", cat: "Cleaning", price: "₹1,299", duration: "3 hrs" },
    "demo-2": { title: "Pest Control", cat: "Pest Control", price: "₹799", duration: "1.5 hrs" },
    "demo-3": { title: "Bathroom & Kitchen Repairs", cat: "Plumbing", price: "₹499", duration: "1 hr" },
    "demo-4": { title: "AC Deep Service", cat: "Appliances", price: "₹1,099", duration: "2 hrs" },
    "demo-5": { title: "Full Home Electrical Work", cat: "Electrical", price: "₹899", duration: "2 hrs" },
    "demo-6": { title: "Custom Carpentry", cat: "Carpentry", price: "Custom Quote", duration: "Varies" },
    "demo-7": { title: "Sofa & Carpet Shampooing", cat: "Cleaning", price: "₹1,599", duration: "2.5 hrs" },
    "demo-8": { title: "Water Tank Cleaning", cat: "Plumbing", price: "₹649", duration: "2 hrs" },
    "demo-9": { title: "Full Home Painting", cat: "Home Painting", price: "₹3,999", duration: "2–5 days" },
};

const TIME_SLOTS = [
    "08:00", "09:00", "10:00", "11:00",
    "12:00", "13:00", "14:00", "15:00",
    "16:00", "17:00", "18:00",
];

export default function BookingPage() {
    const params = useParams();
    const router = useRouter();
    const serviceId = params.serviceId as string;
    const service = DEMO_SERVICES[serviceId];

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split("T")[0];

    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("");
    const [addressLine, setAddressLine] = useState("");
    const [city, setCity] = useState("");
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        const token = getAccessToken();
        if (!token) {
            router.push(`/login?redirect=/booking/${serviceId}`);
            return;
        }

        if (!selectedDate || !selectedTime) {
            setError("Please select a date and time slot.");
            return;
        }

        setLoading(true);
        try {
            await fetchApi("/v1/bookings", {
                method: "POST",
                token,
                body: {
                    serviceId,
                    scheduledDate: selectedDate,
                    scheduledTime: selectedTime + ":00",
                    serviceAddressLine: addressLine,
                    serviceCity: city,
                    customerNotes: notes || null,
                },
            });
            setSuccess(true);
            setTimeout(() => router.push("/customer/dashboard"), 2000);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Booking failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center glass p-12 rounded-3xl max-w-md"
                >
                    <CheckCircle className="w-16 h-16 mx-auto mb-6 text-green-400" />
                    <h2 className="text-3xl font-medium tracking-tighter mb-3">Booking Confirmed!</h2>
                    <p className="text-white/50">Your request has been sent to the provider. Redirecting to your dashboard…</p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-white/30">
            <Navbar />

            <main className="pt-32 pb-24 px-6 max-w-3xl mx-auto">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

                    <Link href="/services" className="inline-flex items-center gap-2 text-white/50 hover:text-white mb-8 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Services
                    </Link>

                    {service && (
                        <div className="glass p-6 rounded-2xl mb-8 flex items-center justify-between">
                            <div>
                                <p className="text-xs uppercase tracking-widest text-white/40 mb-1">{service.cat}</p>
                                <h2 className="text-2xl font-medium">{service.title}</h2>
                                <p className="text-white/50 text-sm mt-1">Approx. {service.duration}</p>
                            </div>
                            <div className="text-2xl font-medium text-right">{service.price}</div>
                        </div>
                    )}

                    <h1 className="text-4xl font-medium tracking-tighter mb-8">Schedule Your Booking</h1>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">

                        {/* Date */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-white/70 mb-3">
                                <Calendar className="w-4 h-4" /> Choose Date
                            </label>
                            <input
                                type="date"
                                min={minDate}
                                required
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-white/30 transition-colors"
                            />
                        </div>

                        {/* Time Slot */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-white/70 mb-3">
                                <Clock className="w-4 h-4" /> Choose Time Slot
                            </label>
                            <div className="grid grid-cols-4 gap-3">
                                {TIME_SLOTS.map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setSelectedTime(t)}
                                        className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${selectedTime === t
                                            ? "bg-white text-black border-white"
                                            : "border-white/20 text-white/60 hover:border-white/40 hover:text-white"
                                            }`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Address */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-white/70 mb-3">
                                <MapPin className="w-4 h-4" /> Service Address
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Flat / Building / Street"
                                value={addressLine}
                                onChange={(e) => setAddressLine(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors mb-3"
                            />
                            <input
                                type="text"
                                required
                                placeholder="City (e.g. Mumbai)"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
                            />
                        </div>

                        {/* Notes */}
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-3">
                                Special Instructions <span className="text-white/30">(optional)</span>
                            </label>
                            <textarea
                                rows={3}
                                placeholder="Any special requirements or notes for the provider…"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors resize-none"
                            />
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-black font-semibold py-4 rounded-2xl text-lg hover:bg-neutral-200 transition-colors disabled:opacity-50"
                        >
                            {loading ? "Confirming…" : "Confirm Booking"}
                        </motion.button>
                    </form>
                </motion.div>
            </main>
        </div>
    );
}
