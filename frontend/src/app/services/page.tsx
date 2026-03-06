"use client";

import { motion } from "framer-motion";
import { Search, Star, Clock, Filter } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";

interface ServiceItem {
    id: string;
    title: string;
    cat: string;
    price: string;
    duration: string;
    rating: number;
    reviews: number;
}

interface ApiService {
    id: string;
    title: string;
    categoryName: string;
    basePrice: number;
    durationMinutes: number;
    averageRating?: number;
    reviewCount?: number;
}

interface ApiPage {
    content: ApiService[];
}

const DEMO_SERVICES: ServiceItem[] = [
    { id: "demo-1", title: "Deep Home Cleaning", cat: "Cleaning", price: "₹1,299", duration: "3 hrs", rating: 4.9, reviews: 1204 },
    { id: "demo-2", title: "Pest Control", cat: "Pest Control", price: "₹799", duration: "1.5 hrs", rating: 4.7, reviews: 843 },
    { id: "demo-3", title: "Bathroom & Kitchen Repairs", cat: "Plumbing", price: "₹499", duration: "1 hr", rating: 4.8, reviews: 976 },
    { id: "demo-4", title: "AC Deep Service", cat: "Appliances", price: "₹1,099", duration: "2 hrs", rating: 4.9, reviews: 2105 },
    { id: "demo-5", title: "Full Home Electrical Work", cat: "Electrical", price: "₹899", duration: "2 hrs", rating: 4.8, reviews: 567 },
    { id: "demo-6", title: "Custom Carpentry", cat: "Carpentry", price: "Custom Quote", duration: "Varies", rating: 4.7, reviews: 312 },
    { id: "demo-7", title: "Sofa & Carpet Shampooing", cat: "Cleaning", price: "₹1,599", duration: "2.5 hrs", rating: 4.8, reviews: 789 },
    { id: "demo-8", title: "Water Tank Cleaning", cat: "Plumbing", price: "₹649", duration: "2 hrs", rating: 4.6, reviews: 432 },
    { id: "demo-9", title: "Full Home Painting", cat: "Home Painting", price: "₹3,999", duration: "2–5 days", rating: 4.9, reviews: 1890 },
];

const CATEGORY_TABS = ["All", "Cleaning", "Plumbing", "Electrical", "Appliances", "Pest Control", "Home Painting", "Carpentry"];

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
};
const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45 } }
};

export default function ServicesPage() {
    const router = useRouter();
    const [activeCategory, setActiveCategory] = useState("All");
    const [query, setQuery] = useState("");
    const [services, setServices] = useState<ServiceItem[]>(DEMO_SERVICES);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const token = getAccessToken();
        if (!token) return;

        setLoading(true);
        fetchApi<ApiPage>("/v1/services/search?size=50", {
            method: "GET",
            token,
        })
            .then((page) => {
                if (page.content && page.content.length > 0) {
                    const mapped: ServiceItem[] = page.content.map((s) => ({
                        id: s.id,
                        title: s.title,
                        cat: s.categoryName || "General",
                        price: `₹${Number(s.basePrice).toLocaleString("en-IN")}`,
                        duration: `${Math.floor(s.durationMinutes / 60) > 0 ? Math.floor(s.durationMinutes / 60) + " hr " : ""}${s.durationMinutes % 60 > 0 ? (s.durationMinutes % 60) + " min" : ""}`.trim(),
                        rating: s.averageRating || 4.8,
                        reviews: s.reviewCount || 0,
                    }));
                    setServices(mapped);
                }
            })
            .catch(() => { /* keep demo data */ })
            .finally(() => setLoading(false));
    }, []);

    const filtered = services.filter((s) => {
        const matchCat = activeCategory === "All" || s.cat === activeCategory;
        const matchQuery = s.title.toLowerCase().includes(query.toLowerCase()) ||
            s.cat.toLowerCase().includes(query.toLowerCase());
        return matchCat && matchQuery;
    });

    const handleBookNow = (service: ServiceItem) => {
        const token = getAccessToken();
        if (!token) {
            router.push(`/login?redirect=/booking/${service.id}`);
            return;
        }
        router.push(`/booking/${service.id}`);
    };

    const getCategoryEmoji = (cat: string) => {
        const map: Record<string, string> = {
            Cleaning: "🧹", Plumbing: "🔧", Electrical: "⚡",
            Appliances: "❄️", "Pest Control": "🛡️", "Home Painting": "🎨",
            Carpentry: "🪵",
        };
        return map[cat] || "🏠";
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
                    className="mb-12"
                >
                    <h1 className="text-5xl md:text-7xl font-medium tracking-tighter mb-4">
                        All Services
                    </h1>
                    <p className="text-white/50 text-lg max-w-xl leading-relaxed">
                        Expert home services starting at <strong className="text-white">₹499</strong>. Book in under 2 minutes.
                    </p>
                </motion.div>

                {/* Search */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                    className="flex flex-col md:flex-row gap-4 mb-8"
                >
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                        <input
                            type="text"
                            placeholder="Search services…"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-6 py-4 glass rounded-2xl text-white/60 hover:text-white transition-colors">
                        <Filter className="w-5 h-5" />
                        <span className="text-sm font-medium">Filters</span>
                    </button>
                </motion.div>

                {/* Category Tabs */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                    className="flex gap-3 overflow-x-auto pb-2 mb-10"
                >
                    {CATEGORY_TABS.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-medium border transition-colors ${activeCategory === cat
                                ? "bg-white text-black border-white"
                                : "border-white/20 text-white/60 hover:text-white hover:border-white/40"
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </motion.div>

                {/* Services Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="glass rounded-3xl overflow-hidden animate-pulse">
                                <div className="h-48 bg-white/5" />
                                <div className="p-6 space-y-3">
                                    <div className="h-4 bg-white/10 rounded w-1/3" />
                                    <div className="h-6 bg-white/10 rounded w-2/3" />
                                    <div className="h-4 bg-white/10 rounded w-1/2" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {filtered.length === 0 ? (
                            <div className="col-span-3 text-center py-24 text-white/40">
                                No services match your search.
                            </div>
                        ) : filtered.map((service) => (
                            <motion.div
                                key={service.id}
                                variants={item}
                                className="glass rounded-3xl overflow-hidden group hover:border-white/20 transition-colors"
                                whileHover={{ y: -4 }}
                            >
                                <div className="h-48 bg-gradient-to-br from-white/5 to-white/10 flex items-center justify-center">
                                    <span className="text-5xl opacity-40 select-none">
                                        {getCategoryEmoji(service.cat)}
                                    </span>
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-white/40">{service.cat}</span>
                                        <div className="flex items-center gap-1 text-sm font-medium">
                                            <Star className="w-4 h-4 fill-white text-white" />
                                            {service.rating.toFixed(1)}
                                            {service.reviews > 0 && (
                                                <span className="text-white/40 text-xs ml-1">({service.reviews.toLocaleString("en-IN")})</span>
                                            )}
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-medium tracking-tight mb-2">{service.title}</h3>
                                    <div className="flex items-center gap-1.5 text-sm text-white/40 mb-4">
                                        <Clock className="w-4 h-4" />
                                        {service.duration}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xl font-medium whitespace-nowrap">{service.price}</span>
                                        <button
                                            onClick={() => handleBookNow(service)}
                                            className="px-5 py-2 rounded-full bg-white text-black font-medium text-sm hover:bg-neutral-200 active:scale-95 transition-all"
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </main>
        </div>
    );
}
