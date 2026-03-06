"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Mail, Lock, User, Phone, Briefcase, MapPin, FileText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchApi } from "@/lib/api";
import { saveTokens } from "@/lib/auth";

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  role: string;
  userId: string;
  email: string;
  firstName: string;
}

export default function RegisterProviderPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    businessName: "",
    bio: "",
    city: "",
    state: "",
    addressLine: "",
    pincode: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await fetchApi<AuthResponse>("/v1/auth/register/provider", {
        method: "POST",
        body: form,
      });
      saveTokens(data);
      document.cookie = `uc_access_token=${data.accessToken}; path=/`;
      document.cookie = `uc_role=${data.role}; path=/`;
      router.push("/provider/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full bg-white/5 border border-white/10 rounded-xl px-12 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors";
  const noIconInputCls =
    "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors";

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <Link
        href="/"
        className="fixed top-8 left-8 text-white/50 hover:text-white transition-colors flex items-center gap-2"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg my-16"
      >
        <div className="glass p-10 rounded-3xl">
          <h1 className="text-3xl font-bold tracking-tighter mb-2 text-center">
            Become a Provider
          </h1>
          <p className="text-white/50 mb-8 text-center">
            Register to offer your services. KYC approval takes 24h.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-white/70 mb-2">First Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input name="firstName" value={form.firstName} onChange={handleChange} required placeholder="John" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-2">Last Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Doe" className={inputCls} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" className={inputCls} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-white/70 mb-2">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={8} placeholder="Min 8 chars" className={inputCls} />
                </div>
              </div>
            </div>

            <hr className="border-white/10" />

            <div>
              <label className="block text-sm text-white/70 mb-2">Business Name</label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input name="businessName" value={form.businessName} onChange={handleChange} required placeholder="John&apos;s Home Services" className={inputCls} />
              </div>
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-2">Bio / About</label>
              <div className="relative">
                <FileText className="absolute left-4 top-3.5 w-4 h-4 text-white/40" />
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Tell customers about your experience..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors resize-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-2">Address</label>
              <input name="addressLine" value={form.addressLine} onChange={handleChange} placeholder="Street address" className={noIconInputCls} />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-white/70 mb-2">City</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input name="city" value={form.city} onChange={handleChange} required placeholder="Mumbai" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-2">State</label>
                <input name="state" value={form.state} onChange={handleChange} required placeholder="Maharashtra" className={noIconInputCls} />
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-2">Pincode</label>
                <input name="pincode" value={form.pincode} onChange={handleChange} placeholder="400001" className={noIconInputCls} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-white text-black font-semibold hover:bg-neutral-200 transition-colors disabled:opacity-50 mt-2"
            >
              {loading ? "Submitting…" : "Submit Registration"}
            </button>
          </form>

          <p className="mt-6 text-center text-white/50 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-white hover:underline">Log in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
