"use client";

import React, { useState } from "react";
import {
  CreditCard,
  QrCode,
  CheckCircle2,
  X,
  Loader2,
  ShieldCheck,
  Building2,
  ArrowRight,
  Copy,
  Check,
  Zap,
  Lock,
  FileCheck,
  ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  scalePrice: string;
  billingCycle: "monthly" | "yearly";
  currencyCode: string;
  onSuccess: () => void;
}

type PaymentMethod = "card" | "upi" | "netbanking";

export function CheckoutModal({
  isOpen,
  onClose,
  scalePrice,
  billingCycle,
  currencyCode,
  onSuccess
}: CheckoutModalProps) {
  const [method, setMethod] = useState<PaymentMethod>("card");

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  // UPI state
  const [upiId, setUpiId] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Net Banking state
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [bankingUserId, setBankingUserId] = useState("");
  const [bankAccountType, setBankAccountType] = useState<"retail" | "corporate">("retail");

  // Common process states
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [transactionId, setTransactionId] = useState("");

  if (!isOpen) return null;

  const handleCopyUpiVpa = () => {
    navigator.clipboard.writeText("nettie.scale@icici");
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsCompleted(true);
      const generatedTxId = "NET-" + Math.random().toString(36).substring(2, 10).toUpperCase();
      setTransactionId(generatedTxId);
      onSuccess();
    }, 2000);
  };

  const resetAndClose = () => {
    setIsCompleted(false);
    setIsProcessing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#141517] dark:bg-[#0E0F12] flex flex-col md:flex-row overflow-y-auto min-h-screen animate-in fade-in duration-200">
      
      {/* LEFT PANEL: 60% Width (White Form Panel) */}
      <div className="w-full md:w-[60%] lg:w-[58%] bg-white dark:bg-[#18191D] p-6 sm:p-10 md:p-14 flex flex-col justify-between min-h-screen md:min-h-full relative">
        
        {/* Top Header & Back Button */}
        <div>
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-5 mb-8">
            <button
              onClick={resetAndClose}
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Pricing</span>
            </button>

            <span className="text-xs font-black tracking-widest text-[#141517] dark:text-[#F4F0E6]">
              NETTIE.
            </span>
          </div>

          <div className="space-y-2 mb-8 text-center sm:text-left">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#9E8A63] dark:text-[#D4C39C]">
              SECURE CHECKOUT
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
              Upgrade to Scale
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500">
              500MB batch headroom & priority on-device WASM engine.
            </p>
          </div>

          {isCompleted ? (
            /* Success Screen */
            <div className="py-8 text-center space-y-6 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] mx-auto flex items-center justify-center shadow-lg">
                <CheckCircle2 className="w-8 h-8 text-[#9E8A63] dark:text-[#D4C39C]" />
              </div>

              <div className="space-y-2">
                <h4 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
                  Payment Verified!
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Your device is now upgraded to NETTIE. Scale Tier.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F4F0E6]/60 dark:bg-zinc-800/60 border border-[#E2DDD0] dark:border-zinc-700/80 text-left text-xs space-y-2.5 font-mono">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Transaction Ref:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{transactionId}</span>
                </div>
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Plan:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    Scale Tier ({scalePrice} / {billingCycle === "yearly" ? "mo billed yearly" : "mo"})
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Status:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Active</span>
                </div>
              </div>

              <Button variant="primary" size="lg" onClick={resetAndClose} className="w-full">
                Continue to Tools
              </Button>
            </div>
          ) : isProcessing ? (
            /* Processing Screen */
            <div className="py-16 text-center space-y-4 max-w-md mx-auto">
              <Loader2 className="w-12 h-12 text-[#9E8A63] dark:text-[#D4C39C] animate-spin mx-auto" />
              <div className="space-y-1">
                <h4 className="font-bold text-lg text-zinc-900 dark:text-zinc-100">
                  Authorizing Payment...
                </h4>
                <p className="text-xs text-zinc-500">
                  Connecting to bank gateway. Please do not refresh.
                </p>
              </div>
            </div>
          ) : (
            /* Form Fields */
            <form onSubmit={handlePaymentSubmit} className="space-y-6 max-w-lg mx-auto sm:mx-0">
              
              {/* Personal Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setMethod("card")}
                    className={`p-3.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      method === "card"
                        ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517] shadow-sm"
                        : "border-[#E2DDD0] dark:border-zinc-800 bg-[#F4F0E6]/30 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Credit / Debit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod("upi")}
                    className={`p-3.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      method === "upi"
                        ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517] shadow-sm"
                        : "border-[#E2DDD0] dark:border-zinc-800 bg-[#F4F0E6]/30 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>UPI / QR Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod("netbanking")}
                    className={`p-3.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      method === "netbanking"
                        ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517] shadow-sm"
                        : "border-[#E2DDD0] dark:border-zinc-800 bg-[#F4F0E6]/30 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Net Banking</span>
                  </button>
                </div>
              </div>

              {/* CARD METHOD FORM */}
              {method === "card" && (
                <div className="space-y-3.5 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="4532 •••• •••• 8921"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                        Expiry Date (MM/YY)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="08/28"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                        Security CVV Code
                      </label>
                      <input
                        type="password"
                        required
                        maxLength={4}
                        placeholder="•••"
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* UPI / QR METHOD FORM */}
              {method === "upi" && (
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 flex flex-col sm:flex-row items-center gap-4">
                    <div className="p-3 bg-white rounded-xl shadow-xs border border-zinc-200 shrink-0">
                      <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
                        <rect width="100" height="100" fill="white" />
                        <rect x="5" y="5" width="25" height="25" fill="#141517" />
                        <rect x="9" y="9" width="17" height="17" fill="white" />
                        <rect x="13" y="13" width="9" height="9" fill="#141517" />

                        <rect x="70" y="5" width="25" height="25" fill="#141517" />
                        <rect x="74" y="9" width="17" height="17" fill="white" />
                        <rect x="78" y="13" width="9" height="9" fill="#141517" />

                        <rect x="5" y="70" width="25" height="25" fill="#141517" />
                        <rect x="9" y="74" width="17" height="17" fill="white" />
                        <rect x="13" y="78" width="9" height="9" fill="#141517" />

                        <rect x="35" y="10" width="8" height="8" fill="#141517" />
                        <rect x="48" y="10" width="12" height="8" fill="#141517" />
                        <rect x="10" y="35" width="8" height="12" fill="#141517" />
                        <rect x="35" y="35" width="30" height="30" fill="#141517" />
                        <rect x="42" y="42" width="16" height="16" fill="white" />
                        <rect x="46" y="46" width="8" height="8" fill="#9E8A63" />
                        <rect x="70" y="35" width="20" height="8" fill="#141517" />
                        <rect x="75" y="50" width="15" height="15" fill="#141517" />
                        <rect x="35" y="75" width="15" height="15" fill="#141517" />
                        <rect x="55" y="75" width="10" height="20" fill="#141517" />
                        <rect x="70" y="70" width="25" height="25" fill="#141517" />
                        <rect x="75" y="75" width="15" height="15" fill="white" />
                      </svg>
                    </div>

                    <div className="space-y-1.5 text-center sm:text-left">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517]">
                        Scan to Pay {scalePrice}
                      </span>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        Scan with GPay, PhonePe, Paytm, or BHIM.
                      </p>

                      <div className="flex items-center justify-center sm:justify-start gap-2 pt-0.5">
                        <span className="text-[11px] font-mono text-zinc-500">nettie.scale@icici</span>
                        <button
                          type="button"
                          onClick={handleCopyUpiVpa}
                          className="text-[11px] font-bold text-[#9E8A63] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedUpi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          {copiedUpi ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Or Enter UPI ID / VPA
                    </label>
                    <input
                      type="text"
                      placeholder="username@paytm"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                    />
                  </div>
                </div>
              )}

              {/* NET BANKING METHOD FORM */}
              {method === "netbanking" && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-xs font-bold text-center">
                    <button
                      type="button"
                      onClick={() => setBankAccountType("retail")}
                      className={`py-2 rounded-lg transition-all cursor-pointer ${
                        bankAccountType === "retail"
                          ? "bg-white dark:bg-zinc-800 shadow-xs text-zinc-900 dark:text-zinc-100"
                          : "text-zinc-500"
                      }`}
                    >
                      Retail Banking
                    </button>
                    <button
                      type="button"
                      onClick={() => setBankAccountType("corporate")}
                      className={`py-2 rounded-lg transition-all cursor-pointer ${
                        bankAccountType === "corporate"
                          ? "bg-white dark:bg-zinc-800 shadow-xs text-zinc-900 dark:text-zinc-100"
                          : "text-zinc-500"
                      }`}
                    >
                      Corporate Banking
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Select Your Bank
                    </label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6] cursor-pointer"
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                      <option value="Punjab National Bank">Punjab National Bank</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Customer ID / NetBanking User ID
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={`Enter your ${selectedBank} Customer ID`}
                      value={bankingUserId}
                      onChange={(e) => setBankingUserId(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                    />
                  </div>
                </div>
              )}

              {/* Submit Action */}
              <div className="pt-3 space-y-3">
                <Button variant="primary" size="lg" type="submit" className="w-full h-12 text-sm font-extrabold">
                  <span>Activate Plan — {scalePrice}</span>
                  <ArrowRight className="w-4 h-4 ml-2 opacity-80" />
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Security Assurances Footer */}
        <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-6 text-center max-w-lg mx-auto sm:mx-0">
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-2">
            Secure · Private · In Your Control
          </p>
          <div className="flex items-center justify-center gap-6 text-[11px] text-zinc-500 font-medium">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> ISO 27001
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> 256-Bit SSL
            </span>
            <span className="flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" /> Zero-Log Gateway
            </span>
          </div>
        </div>

      </div>

      {/* RIGHT PANEL: 40% Width (Luxury Branded Dark Benefits Panel spanning 100% Height) */}
      <div className="w-full md:w-[40%] lg:w-[42%] bg-[#141517] dark:bg-[#111215] p-6 sm:p-10 md:p-14 text-white flex flex-col justify-between min-h-full border-t md:border-t-0 md:border-l border-zinc-800 relative overflow-hidden">
        
        {/* Geometric Background Rings */}
        <div className="absolute top-0 right-0 w-64 h-64 border border-white/10 rounded-full -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 border border-[#9E8A63]/20 rounded-full -ml-16 -mb-16 pointer-events-none" />

        <div className="space-y-8 relative z-10">
          <div>
            <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-[#9E8A63] text-black">
              NETTIE. SCALE
            </span>
            <h3 className="text-3xl sm:text-4xl font-black mt-4 text-white tracking-tight leading-tight">
              Upgrade to Scale
            </h3>
            <p className="text-xs text-zinc-400 mt-2">
              Headroom for power users & professional workflows.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
              <span className="text-zinc-200">Full access to all 23 WASM tools</span>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
              <span className="text-zinc-200">Increased <strong>500MB</strong> batch file headroom</span>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
              <span className="text-zinc-200">Priority execution queue for WASM & Class B jobs</span>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
              <span className="text-zinc-200">Batch ZIP processing & instant downloading</span>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
              <span className="text-zinc-200">Zero Ads, zero tracking, zero data retention</span>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-4 h-4 text-[#9E8A63] shrink-0 mt-0.5" />
              <span className="text-zinc-200">Direct priority support from engineering team</span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-zinc-800 relative z-10">
          <div className="text-3xl font-black font-mono text-white">
            {scalePrice} <span className="text-xs font-normal text-zinc-400">/ {billingCycle === "yearly" ? "month (billed yearly)" : "month"}</span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-1.5">
            Cancel anytime. No lock-in or hidden renewal fees.
          </p>
        </div>

      </div>
    </div>
  );
}
