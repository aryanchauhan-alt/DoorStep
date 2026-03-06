"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearTokens, getAccessToken, getFirstName, getRole } from "@/lib/auth";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setRole(getRole());
    setName(getFirstName());
  }, [pathname]);

  const handleLogout = () => {
    clearTokens();
    document.cookie = "uc_access_token=; path=/; max-age=0";
    document.cookie = "uc_role=; path=/; max-age=0";
    router.push("/");
  };

  const isActive = (href: string) =>
    `transition-colors ${pathname === href ? "text-white" : "text-white/60 hover:text-white"}`;

  return (
    <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl font-bold tracking-tighter"
        >
          <Link href="/">UrbanCompany</Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-6 text-sm font-medium"
        >
          <Link href="/services" className={isActive("/services")}>
            Services
          </Link>

          {role === "ADMIN" && (
            <Link href="/admin/dashboard" className={isActive("/admin/dashboard")}>
              Admin
            </Link>
          )}

          {role === "PROVIDER" && (
            <>
              <Link href="/provider/dashboard" className={isActive("/provider/dashboard")}>
                Dashboard
              </Link>
              <Link href="/my-bookings" className={isActive("/my-bookings")}>
                My Jobs
              </Link>
            </>
          )}

          {role === "CUSTOMER" && (
            <>
              <Link href="/customer/dashboard" className={isActive("/customer/dashboard")}>
                Dashboard
              </Link>
              <Link href="/my-bookings" className={isActive("/my-bookings")}>
                My Bookings
              </Link>
            </>
          )}

          {(!mounted || !role) ? (
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-neutral-200 transition-colors"
            >
              Log In
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              {name && <span className="text-white/50 text-sm">Hi, {name}</span>}
              <button
                onClick={handleLogout}
                className="px-5 py-2.5 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-colors"
              >
                Log Out
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </nav>
  );
}

