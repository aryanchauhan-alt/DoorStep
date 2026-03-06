"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Mail, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { fetchApi } from "@/lib/api";
import { saveTokens } from "@/lib/auth";
import { GoogleLogin } from "@react-oauth/google";

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  role: string;
  userId: string;
  email: string;
  firstName: string;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectAfterLogin = (role: string) => {
    const redirect = searchParams.get("redirect");
    if (redirect) { router.push(redirect); return; }
    if (role === "ADMIN") router.push("/admin/dashboard");
    else if (role === "PROVIDER") router.push("/provider/dashboard");
    else router.push("/customer/dashboard");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await fetchApi<AuthResponse>("/v1/auth/login", {
        method: "POST",
        body: { email, password },
      });
      saveTokens(data);
      document.cookie = `uc_access_token=${data.accessToken}; path=/`;
      document.cookie = `uc_role=${data.role}; path=/`;
      redirectAfterLogin(data.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    if (!credentialResponse.credential) return;
    setError("");
    setLoading(true);
    try {
      const data = await fetchApi<AuthResponse>("/v1/auth/oauth/google", {
        method: "POST",
        body: { idToken: credentialResponse.credential },
      });
      saveTokens(data);
      document.cookie = `uc_access_token=${data.accessToken}; path=/`;
      document.cookie = `uc_role=${data.role}; path=/`;
      redirectAfterLogin(data.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass p-10 rounded-3xl text-center">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h1 className="text-3xl font-bold tracking-tighter mb-2">Welcome Back</h1>
        <p className="text-white/50 mb-8">Enter your credentials to access your account.</p>
      </motion.div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      <form className="space-y-4 text-left" onSubmit={handleSubmit}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-12 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <label className="block text-sm font-medium text-white/70 mb-2">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-12 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>
        </motion.div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          type="submit"
          disabled={loading}
          className="w-full bg-white text-black font-medium rounded-xl py-3.5 mt-4 hover:bg-neutral-200 transition-colors disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign In"}
        </motion.button>
      </form>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 pt-6 border-t border-white/10 text-sm text-white/50 text-center space-y-2"
      >
        <p>Or sign in with</p>
        <div className="flex justify-center py-2">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError("Google sign-in failed.")}
            useOneTap={false}
            theme="filled_black"
            text="signin_with"
            shape="pill"
          />
        </div>
        <p>
          New customer?{" "}
          <Link href="/register/customer" className="text-white hover:underline">
            Create account
          </Link>
        </p>
        <p>
          Want to offer services?{" "}
          <Link href="/register/provider" className="text-white hover:underline">
            Register as Provider
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-white/30 flex items-center justify-center p-6">
      <Link
        href="/"
        className="fixed top-8 left-8 text-white/50 hover:text-white transition-colors flex items-center gap-2"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Home</span>
      </Link>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Suspense fallback={<div className="glass p-10 rounded-3xl text-center text-white/50">Loading…</div>}>
          <LoginForm />
        </Suspense>
      </motion.div>
    </div>
  );
}
