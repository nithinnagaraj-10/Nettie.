"use client";

import React, { useState } from "react";
import { Receipt, Percent, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function GstCalculatorTool() {
  const [amount, setAmount] = useState<number>(10000);
  const [taxRate, setTaxRate] = useState<number>(18);
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [currency, setCurrency] = useState<string>("INR (₹)");

  // Calculations
  let gstAmount = 0;
  let netAmount = 0;
  let totalAmount = 0;

  if (mode === "exclusive") {
    netAmount = amount;
    gstAmount = (amount * taxRate) / 100;
    totalAmount = amount + gstAmount;
  } else {
    totalAmount = amount;
    gstAmount = amount - amount / (1 + taxRate / 100);
    netAmount = amount - gstAmount;
  }

  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;

  const symbol = currency.includes("INR") ? "₹" : currency.includes("USD") ? "$" : "€";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Input Panel */}
      <div className="lg:col-span-7 space-y-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" /> GST / VAT Parameters
          </h3>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-8 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 text-xs"
          >
            <option value="INR (₹)">₹ INR (India)</option>
            <option value="USD ($)">$ USD</option>
            <option value="EUR (€)">€ EUR</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Amount ({symbol})
          </label>
          <input
            type="number"
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-base font-bold font-mono focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            Tax Calculation Mode
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode("exclusive")}
              className={`p-3 rounded-xl border text-left transition-all ${
                mode === "exclusive"
                  ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold"
                  : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
              }`}
            >
              <p className="text-xs">GST Exclusive</p>
              <p className="text-[10px] opacity-75">Add GST on top of base amount</p>
            </button>
            <button
              type="button"
              onClick={() => setMode("inclusive")}
              className={`p-3 rounded-xl border text-left transition-all ${
                mode === "inclusive"
                  ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold"
                  : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
              }`}
            >
              <p className="text-xs">GST Inclusive</p>
              <p className="text-[10px] opacity-75">Extract GST from total price</p>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            Tax Rate (%)
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {[5, 12, 18, 28].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setTaxRate(rate)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                  taxRate === rate
                    ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517]"
                    : "border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100"
                }`}
              >
                {rate}%
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Custom Rate:</span>
            <input
              type="number"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              className="w-24 h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-bold"
            />
            <span className="text-xs text-zinc-500">%</span>
          </div>
        </div>
      </div>

      {/* Output Breakdown */}
      <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
        <div>
          <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">
            Calculation Summary
          </h4>

          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs text-zinc-600 dark:text-zinc-400">Net Base Amount</span>
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                {symbol}{netAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs text-zinc-600 dark:text-zinc-400">Total GST ({taxRate}%)</span>
              <span className="text-sm font-bold text-[#9E8A63] dark:text-[#D4C39C] font-mono">
                +{symbol}{gstAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>

            {currency.includes("INR") && (
              <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
                <div>
                  <p className="text-zinc-500">CGST ({(taxRate / 2).toFixed(1)}%)</p>
                  <p className="font-bold text-zinc-800 dark:text-zinc-200 font-mono">
                    {symbol}{cgst.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">SGST ({(taxRate / 2).toFixed(1)}%)</p>
                  <p className="font-bold text-zinc-800 dark:text-zinc-200 font-mono">
                    {symbol}{sgst.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2">
              <span className="text-xs font-semibold text-zinc-500">Total Amount Payable</span>
              <p className="text-3xl font-black text-zinc-900 dark:text-zinc-100 font-mono mt-1">
                {symbol}{totalAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-[11px] text-zinc-700 dark:text-zinc-400 flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0" />
          <span>Configured for India CGST/SGST splitting or global VAT rules.</span>
        </div>
      </div>
    </div>
  );
}
