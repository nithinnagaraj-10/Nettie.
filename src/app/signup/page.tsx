"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ShieldCheck, Lock, ArrowRight, Key, Mail, User } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      if (typeof window !== "undefined") {
        localStorage.setItem("nettie_user_name", name || "User");
        localStorage.setItem("nettie_user_email", email || "user@nettie.app");
        localStorage.setItem("nettie_is_logged_in", "true");
      }
      setIsLoading(false);
      router.push("/account");
    }, 1200);
  };

  return (
    <div className="py-12 sm:py-20 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-[#F9F6F0] dark:bg-[#18191D] rounded-3xl border border-[#E2DDD0] dark:border-[#25272D] p-7 sm:p-9 shadow-sm space-y-6">
        
        {/* Title Header */}
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#141517] dark:text-[#F4F0E6]">
            Create new account
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Free forever · Zero server logs · 100% On-device privacy
          </p>
        </div>

        {/* Social Authentication */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleSignup}
            className="p-3 rounded-xl border border-[#E2DDD0] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700/80 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={handleSignup}
            className="p-3 rounded-xl border border-[#E2DDD0] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700/80 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Key className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0" />
            <span>Passkey</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E2DDD0] dark:border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
            <span className="bg-[#F9F6F0] dark:bg-[#18191D] px-2 text-zinc-400">OR REGISTER WITH EMAIL</span>
          </div>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-[#E2DDD0] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-[#E2DDD0] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-[#E2DDD0] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
              />
            </div>
          </div>

          <Button variant="primary" size="lg" type="submit" isLoading={isLoading} className="w-full h-11 text-xs font-bold rounded-xl">
            <span>Create account</span>
            <ArrowRight className="w-4 h-4 ml-1.5 opacity-80" />
          </Button>
        </form>

        {/* Footer Link & Security Badges */}
        <div className="space-y-3 pt-2 border-t border-[#E2DDD0] dark:border-zinc-800">
          <p className="text-center text-xs text-zinc-500 font-medium">
            Already a NETTIE member?{" "}
            <Link href="/login" className="font-bold text-[#141517] dark:text-[#F4F0E6] underline hover:text-[#9E8A63]">
              Log in
            </Link>
          </p>

          <div className="flex items-center justify-between text-[10px] text-zinc-400 font-medium pt-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> 100% On-Device WASM
            </span>
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> Zero Server Logs
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
