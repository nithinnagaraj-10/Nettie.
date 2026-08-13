"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Check, Zap, CheckCircle2, ChevronDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CheckoutModal } from "@/components/pricing/CheckoutModal";

interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  monthlyScale: string;
  yearlyScale: string;
  yearlyBilledTotal: string;
}

const CURRENCIES: Record<string, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", name: "United States (USD)", monthlyScale: "$3.99", yearlyScale: "$2.39", yearlyBilledTotal: "$28.68" },
  INR: { code: "INR", symbol: "₹", name: "India (INR)", monthlyScale: "₹199", yearlyScale: "₹119", yearlyBilledTotal: "₹1,428" },
  EUR: { code: "EUR", symbol: "€", name: "Eurozone (EUR)", monthlyScale: "€3.49", yearlyScale: "€2.09", yearlyBilledTotal: "€25.08" },
  GBP: { code: "GBP", symbol: "£", name: "United Kingdom (GBP)", monthlyScale: "£2.99", yearlyScale: "£1.79", yearlyBilledTotal: "£21.48" },
  CAD: { code: "CAD", symbol: "CA$", name: "Canada (CAD)", monthlyScale: "CA$4.99", yearlyScale: "CA$2.99", yearlyBilledTotal: "CA$35.88" },
  AUD: { code: "AUD", symbol: "A$", name: "Australia (AUD)", monthlyScale: "A$5.49", yearlyScale: "A$3.29", yearlyBilledTotal: "A$39.48" },
  JPY: { code: "JPY", symbol: "¥", name: "Japan (JPY)", monthlyScale: "¥490", yearlyScale: "¥290", yearlyBilledTotal: "¥3,480" },
};

export function PricingTiers() {
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isScaleActive, setIsScaleActive] = useState(false);
  const [showTable, setShowTable] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("nettie_scale_active");
      if (active === "true") {
        setIsScaleActive(true);
      }
    }

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const lang = navigator.language || "";

      if (tz.includes("Kolkata") || tz.includes("Asia/Calcutta") || lang.includes("en-IN")) {
        setSelectedCurrency("INR");
      } else if (tz.includes("Europe/London")) {
        setSelectedCurrency("GBP");
      } else if (tz.includes("Europe/")) {
        setSelectedCurrency("EUR");
      } else if (tz.includes("America/Toronto") || tz.includes("America/Vancouver") || lang.includes("en-CA")) {
        setSelectedCurrency("CAD");
      } else if (tz.includes("Australia/")) {
        setSelectedCurrency("AUD");
      } else if (tz.includes("Asia/Tokyo")) {
        setSelectedCurrency("JPY");
      } else {
        setSelectedCurrency("USD");
      }
    } catch (e) {
      setSelectedCurrency("USD");
    }
  }, []);

  const handlePaymentSuccess = () => {
    setIsScaleActive(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("nettie_scale_active", "true");
    }
  };

  const currentCurrency = CURRENCIES[selectedCurrency] || CURRENCIES.USD;
  const displayScalePrice = billingCycle === "yearly" ? currentCurrency.yearlyScale : currentCurrency.monthlyScale;

  return (
    <>
      <div className="space-y-12">
        {/* Billing Cycle Switcher */}
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="relative inline-flex items-center p-1.5 rounded-full bg-[#F4F0E6] dark:bg-zinc-800 border border-[#E2DDD0] dark:border-zinc-700 shadow-2xs">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517] shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                billingCycle === "yearly"
                  ? "bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517] shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              <span>Yearly Billing</span>
            </button>

            {/* Discount Badge */}
            <span className="absolute -top-3 -right-3 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#141517] text-[#D4C39C] dark:bg-[#F4F0E6] dark:text-[#141517] border border-[#9E8A63] shadow-xs">
              -40% OFF
            </span>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            {billingCycle === "yearly"
              ? `Billed annually at ${currentCurrency.yearlyBilledTotal}/year (${currentCurrency.symbol}0 commitment per job)`
              : "Billed monthly, cancel anytime without hidden fees"}
          </p>
        </div>

        {/* 3 Pricing Cards Grid (Basic, Premium Scale, Business) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          
          {/* 1. Basic (Core Free) */}
          <div className="p-7 rounded-3xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] space-y-6 flex flex-col justify-between shadow-2xs">
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <span className="px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  Basic
                </span>
                <p className="text-xs text-zinc-500 pt-1">Best for simple use</p>
                <div className="pt-2">
                  <p className="text-3xl font-black text-zinc-900 dark:text-zinc-100 font-mono">
                    {currentCurrency.symbol}0
                  </p>
                  <span className="text-[11px] text-zinc-400">Free forever</span>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-zinc-700 dark:text-zinc-300 border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>Full access to all 23 WASM tools</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>100MB file size per task</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>100% browser on-device processing</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>Zero ad trackers or paywalls</span>
                </li>
              </ul>
            </div>

            <Link href="/tools" className="block pt-4">
              <Button variant="outline" size="md" className="w-full">
                Start for free
              </Button>
            </Link>
          </div>

          {/* 2. Premium (Scale Tier - Featured) */}
          <div className="p-7 rounded-3xl bg-white dark:bg-[#18191D] border-2 border-[#141517] dark:border-[#F4F0E6] space-y-6 flex flex-col justify-between shadow-xl relative scale-105 z-10">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517]">
              RECOMMENDED
            </div>

            <div className="space-y-6 pt-1">
              <div className="text-center space-y-1">
                <span className="px-3 py-1 rounded-full text-[10px] uppercase font-extrabold tracking-wider bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517]">
                  Premium Scale
                </span>
                <p className="text-xs text-zinc-500 pt-1">Best for power users & teams</p>
                <div className="pt-2">
                  <p className="text-4xl font-black text-zinc-900 dark:text-zinc-100 font-mono">
                    {displayScalePrice}
                  </p>
                  <span className="text-[11px] text-zinc-500">
                    / month {billingCycle === "yearly" ? "(billed yearly)" : ""}
                  </span>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-zinc-700 dark:text-zinc-300 border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0 mt-0.5" />
                  <span><strong>Full access</strong> to all WASM tools</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0 mt-0.5" />
                  <span>Increased <strong>500MB</strong> batch file size</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0 mt-0.5" />
                  <span><strong>Priority execution queue</strong> for WASM engine</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0 mt-0.5" />
                  <span>ZIP batch archive downloads</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0 mt-0.5" />
                  <span>Direct priority engineering support</span>
                </li>
              </ul>
            </div>

            <div className="pt-4">
              <Button
                variant={isScaleActive ? "outline" : "primary"}
                size="lg"
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full font-extrabold"
              >
                {isScaleActive ? (
                  <span className="flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Scale Tier Active
                  </span>
                ) : (
                  <span>Activate Scale Tier</span>
                )}
              </Button>
            </div>
          </div>

          {/* 3. Business (Enterprise) */}
          <div className="p-7 rounded-3xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] space-y-6 flex flex-col justify-between shadow-2xs">
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <span className="px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  Business
                </span>
                <p className="text-xs text-zinc-500 pt-1">Best for growing teams</p>
                <div className="pt-2">
                  <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
                    Custom Volume
                  </p>
                  <span className="text-[11px] text-zinc-400">Dedicated capacity</span>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-zinc-700 dark:text-zinc-300 border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>Dedicated self-hosted container instance</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>Unlimited batch processing & custom SLAs</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>Centralized team billing & invoices</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
                  <span>Dedicated account manager</span>
                </li>
              </ul>
            </div>

            <a href="mailto:support@nettie.app?subject=Enterprise%20Volume%20Inquiry" className="block pt-4">
              <Button variant="outline" size="md" className="w-full">
                Contact Sales
              </Button>
            </a>
          </div>

        </div>

        {/* Detailed "Compare the Plans" Feature Matrix Section */}
        <div className="pt-8 space-y-6">
          <button
            onClick={() => setShowTable(!showTable)}
            className="flex items-center justify-center gap-2 mx-auto text-lg font-bold text-zinc-900 dark:text-zinc-100 hover:text-[#9E8A63] cursor-pointer transition-colors"
          >
            <span>Compare the plans</span>
            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${showTable ? "rotate-180" : ""}`} />
          </button>

          {showTable && (
            <div className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs overflow-x-auto animate-in fade-in duration-200">
              <table className="w-full text-left text-xs border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-extrabold">
                    <th className="py-4 px-4 w-1/3">Features</th>
                    <th className="py-4 px-4 text-center">Basic (Free)</th>
                    <th className="py-4 px-4 text-center bg-[#F4F0E6]/50 dark:bg-zinc-800/50">Premium Scale</th>
                    <th className="py-4 px-4 text-center">Business</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-zinc-700 dark:text-zinc-300">
                  {/* Category: Tools & Limits */}
                  <tr className="bg-zinc-50/50 dark:bg-zinc-900/40 font-bold text-zinc-900 dark:text-zinc-100">
                    <td colSpan={4} className="py-2.5 px-4 text-[11px] uppercase tracking-wider text-[#9E8A63] dark:text-[#D4C39C]">
                      Tools & Limits
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Tools included</td>
                    <td className="py-3 px-4 text-center">All 23 Tools</td>
                    <td className="py-3 px-4 text-center bg-[#F4F0E6]/50 dark:bg-zinc-800/50 font-bold">All 23 Tools</td>
                    <td className="py-3 px-4 text-center">All 23 Tools</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Batch processing limit</td>
                    <td className="py-3 px-4 text-center text-zinc-500">100MB per batch</td>
                    <td className="py-3 px-4 text-center bg-[#F4F0E6]/50 dark:bg-zinc-800/50 font-bold text-zinc-900 dark:text-zinc-100">
                      500MB per batch
                    </td>
                    <td className="py-3 px-4 text-center font-bold">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Priority WASM execution queue</td>
                    <td className="py-3 px-4 text-center text-zinc-400">—</td>
                    <td className="py-3 px-4 text-center bg-[#F4F0E6]/50 dark:bg-zinc-800/50">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                  </tr>

                  {/* Category: Security & Privacy */}
                  <tr className="bg-zinc-50/50 dark:bg-zinc-900/40 font-bold text-zinc-900 dark:text-zinc-100">
                    <td colSpan={4} className="py-2.5 px-4 text-[11px] uppercase tracking-wider text-[#9E8A63] dark:text-[#D4C39C]">
                      Privacy & Security
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">100% On-device WASM processing</td>
                    <td className="py-3 px-4 text-center">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center bg-[#F4F0E6]/50 dark:bg-zinc-800/50">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Zero ad trackers & no paywalls</td>
                    <td className="py-3 px-4 text-center">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center bg-[#F4F0E6]/50 dark:bg-zinc-800/50">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Check className="w-4 h-4 text-[#9E8A63] mx-auto" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Customer support</td>
                    <td className="py-3 px-4 text-center text-zinc-500">Community</td>
                    <td className="py-3 px-4 text-center bg-[#F4F0E6]/50 dark:bg-zinc-800/50 font-bold text-zinc-900 dark:text-zinc-100">
                      Priority Direct
                    </td>
                    <td className="py-3 px-4 text-center font-bold">Dedicated Manager</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Payment Gateway Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        scalePrice={displayScalePrice}
        billingCycle={billingCycle}
        currencyCode={currentCurrency.code}
        onSuccess={handlePaymentSuccess}
      />
    </>
  );
}
