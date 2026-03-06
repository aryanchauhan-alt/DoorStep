"use client";

import { motion } from "framer-motion";
import { ArrowRight, Star, Shield, Clock, ChevronRight } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useEffect, useState } from "react";
import { getAccessToken, getRole } from "@/lib/auth";

export default function Home() {
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    setUserRole(getAccessToken() ? getRole() : null);
  }, []);

  const getDashboardHref = () => {
    if (userRole === "CUSTOMER") return "/customer/dashboard";
    if (userRole === "PROVIDER") return "/provider/dashboard";
    if (userRole === "ADMIN") return "/admin/dashboard";
    return "/services";
  };

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  };

  const staggerContainer = {
    animate: { transition: { staggerChildren: 0.1 } }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white/30">
      <Navbar />

      <main className="pt-32 pb-16 px-6 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
        <motion.div
          initial="initial"
          animate="animate"
          variants={staggerContainer}
          className="max-w-4xl"
        >
          <motion.h1
            variants={fadeIn}
            className="text-6xl md:text-8xl font-medium tracking-tighter leading-[1.1] mb-8"
          >
            Premium Home Services.<br />
            <span className="text-white/40">Delivered instantly.</span>
          </motion.h1>

          <motion.p
            variants={fadeIn}
            className="text-xl md:text-2xl text-white/60 mb-12 max-w-2xl leading-relaxed"
          >
            Expert professionals at your doorstep. Transparent pricing in ₹, verified providers, seamless booking.
          </motion.p>

          <motion.div variants={fadeIn} className="flex flex-wrap items-center gap-4">
            {userRole ? (
              <Link
                href={getDashboardHref()}
                className="group flex items-center gap-2 px-8 py-4 rounded-full bg-white text-black text-lg font-medium hover:bg-neutral-200 transition-all"
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link
                  href="/services"
                  className="group flex items-center gap-2 px-8 py-4 rounded-full bg-white text-black text-lg font-medium hover:bg-neutral-200 transition-all"
                >
                  Book a Service
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/register/provider"
                  className="group flex items-center gap-2 px-8 py-4 rounded-full border border-white/20 text-white text-lg font-medium hover:border-white/40 hover:bg-white/5 transition-all"
                >
                  Offer Your Services
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </>
            )}
            <div className="flex items-center gap-4 text-sm text-white/50">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-black bg-neutral-800" />
                ))}
              </div>
              <p>Trusted by 1M+ customers in India</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32"
        >
          {[
            { icon: Star, title: "Top Rated Professionals", desc: "Every provider is vetted, verified, and highly rated by Indian customers." },
            { icon: Shield, title: "Secure & Guaranteed", desc: "Pay securely via Razorpay — UPI, cards, net banking all accepted." },
            { icon: Clock, title: "On-Demand Scheduling", desc: "Book for today or schedule for the exact date and time you want." }
          ].map((feature, i) => (
            <div key={i} className="glass p-8 rounded-3xl hover:bg-white/5 transition-colors">
              <feature.icon className="w-10 h-10 mb-6 text-white/80" strokeWidth={1.5} />
              <h3 className="text-xl font-medium mb-3">{feature.title}</h3>
              <p className="text-white/60 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </motion.div>

        {/* Provider CTA Banner */}
        {!userRole && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="mt-16 glass p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6"
          >
            <div>
              <h2 className="text-2xl font-medium tracking-tight mb-2">Are you a service professional?</h2>
              <p className="text-white/50">Join thousands of providers across India earning ₹50,000+ per month on Urban Company.</p>
            </div>
            <Link
              href="/register/provider"
              className="whitespace-nowrap px-7 py-3.5 rounded-full bg-white text-black font-medium hover:bg-neutral-200 transition-colors"
            >
              Register as Provider →
            </Link>
          </motion.div>
        )}
      </main>
    </div>
  );
}
