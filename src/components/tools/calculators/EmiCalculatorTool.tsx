"use client";

import React, { useState } from "react";
import { Landmark, PieChart, Info } from "lucide-react";

export function EmiCalculatorTool() {
  const [principal, setPrincipal] = useState<number>(2500000);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [currency, setCurrency] = useState<string>("USD ($)");

  // EMI formula: E = P * r * (1 + r)^n / ((1 + r)^n - 1)
  const monthlyRate = interestRate / 12 / 100;
  const totalMonths = tenureYears * 12;

  let emi = 0;
  let totalPayment = 0;
  let totalInterest = 0;

  if (principal > 0 && interestRate > 0 && totalMonths > 0) {
    emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
      (Math.pow(1 + monthlyRate, totalMonths) - 1);
    totalPayment = emi * totalMonths;
    totalInterest = totalPayment - principal;
  }

  const principalRatio = totalPayment > 0 ? (principal / totalPayment) * 100 : 50;
  const interestRatio = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 50;

  const symbol = currency.includes("USD") ? "$" : currency.includes("EUR") ? "€" : "₹";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Inputs */}
      <div className="lg:col-span-7 space-y-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Landmark className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" /> Loan Parameters
          </h3>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-8 px-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 text-xs"
          >
            <option value="USD ($)">$ USD</option>
            <option value="EUR (€)">€ EUR</option>
            <option value="INR (₹)">₹ INR</option>
          </select>
        </div>

        {/* Principal Slider & Input */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Loan Amount ({symbol})
            </label>
            <span className="text-sm font-bold font-mono text-[#9E8A63] dark:text-[#D4C39C]">
              {symbol}{principal.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="10000"
            max="20000000"
            step="10000"
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#141517] dark:accent-[#D4C39C]"
          />
          <input
            type="number"
            value={principal || ""}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="w-full h-10 px-3 mt-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono"
          />
        </div>

        {/* Interest Rate */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Annual Interest Rate (%)
            </label>
            <span className="text-sm font-bold font-mono text-[#9E8A63] dark:text-[#D4C39C]">
              {interestRate}%
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="25"
            step="0.1"
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#141517] dark:accent-[#D4C39C]"
          />
        </div>

        {/* Tenure Years */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Loan Tenure (Years)
            </label>
            <span className="text-sm font-bold font-mono text-[#9E8A63] dark:text-[#D4C39C]">
              {tenureYears} Years ({totalMonths} Months)
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="30"
            step="1"
            value={tenureYears}
            onChange={(e) => setTenureYears(Number(e.target.value))}
            className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#141517] dark:accent-[#D4C39C]"
          />
        </div>
      </div>

      {/* Results */}
      <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
        <div>
          <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">
            Payment Breakdown
          </h4>

          <div className="p-4 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700 text-center mb-6">
            <p className="text-xs text-[#141517] dark:text-[#F4F0E6] font-medium">
              Monthly EMI Payment
            </p>
            <p className="text-3xl font-black text-[#141517] dark:text-[#F4F0E6] font-mono mt-1">
              {symbol}{Math.round(emi).toLocaleString()}
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-500">Principal Amount:</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono">
                {symbol}{principal.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-500">Total Interest Payable:</span>
              <span className="font-bold text-purple-600 dark:text-purple-400 font-mono">
                {symbol}{Math.round(totalInterest).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pb-2">
              <span className="text-zinc-500">Total Payment:</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                {symbol}{Math.round(totalPayment).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Visual Ratio Bar */}
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-[#9E8A63] dark:text-[#D4C39C]">
                Principal ({principalRatio.toFixed(1)}%)
              </span>
              <span className="text-purple-600 dark:text-purple-400">
                Interest ({interestRatio.toFixed(1)}%)
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex">
              <div style={{ width: `${principalRatio}%` }} className="bg-[#141517] dark:bg-[#D4C39C] h-full" />
              <div style={{ width: `${interestRatio}%` }} className="bg-purple-500 h-full" />
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 flex items-center gap-2">
          <Info className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C] shrink-0" />
          <span>Calculated using standard reducing balance financial amortization formulas.</span>
        </div>
      </div>
    </div>
  );
}
