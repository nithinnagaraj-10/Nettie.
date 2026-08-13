"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getPastRecords, clearPastRecords, ActivityRecord } from "@/lib/activity-log";
import { History, Trash2, ShieldCheck, CheckCircle2, User, Zap, Lock, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AccountPage() {
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [userEmail, setUserEmail] = useState("user@nettie.app");
  const [isScaleActive, setIsScaleActive] = useState(false);

  useEffect(() => {
    setRecords(getPastRecords());
    if (typeof window !== "undefined") {
      const email = localStorage.getItem("nettie_user_email");
      if (email) setUserEmail(email);
      const active = localStorage.getItem("nettie_scale_active");
      if (active === "true") setIsScaleActive(true);
    }
  }, []);

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to clear all past tool records stored on this device?")) {
      clearPastRecords();
      setRecords([]);
    }
  };

  return (
    <div className="space-y-8 w-full max-w-5xl mx-auto py-6 sm:py-10">
      {/* User Profile Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] flex items-center justify-center text-xl font-bold font-mono shadow-sm shrink-0">
            {userEmail.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100">
                {userEmail}
              </h1>
              {isScaleActive && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#141517] text-[#D4C39C] dark:bg-[#F4F0E6] dark:text-[#141517]">
                  SCALE TIER
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9E8A63] dark:text-[#D4C39C]" />
              Zero-Knowledge Local Storage Session
            </p>
          </div>
        </div>

        <Link href="/pricing">
          <Button variant={isScaleActive ? "outline" : "primary"} size="md" className="font-extrabold text-xs">
            {isScaleActive ? "Manage Scale Plan" : "Upgrade to Scale Tier"}
          </Button>
        </Link>
      </div>

      {/* Past Records Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <History className="w-5 h-5 text-[#9E8A63] dark:text-[#D4C39C]" />
              <span>Past Tool Execution Records</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Revisit your recent conversions, formatted code payloads, and calculated records.
            </p>
          </div>

          {records.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {/* Records List */}
        {records.length === 0 ? (
          <div className="p-10 sm:p-14 rounded-3xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] text-center space-y-4 shadow-2xs">
            <div className="w-12 h-12 rounded-full bg-[#F4F0E6] dark:bg-zinc-800 text-zinc-400 mx-auto flex items-center justify-center">
              <History className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                No Past Records Saved Yet
              </h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                As you use tools like PDF merger, image compressor, or calculators, your recent activity logs will appear here for easy tracking.
              </p>
            </div>
            <Link href="/tools" className="inline-block pt-2">
              <Button variant="primary" size="md" className="text-xs font-bold">
                Explore All Tools
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl overflow-hidden shadow-xs divide-y divide-zinc-100 dark:divide-zinc-800">
            {records.map((rec) => (
              <div key={rec.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
                      {rec.toolName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F0E6] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {rec.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                    {rec.details}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 text-xs">
                  <span className="text-zinc-400 font-mono text-[11px]">
                    {new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(rec.timestamp).toLocaleDateString()}
                  </span>
                  <Link href={`/tools/${rec.toolSlug}`}>
                    <Button variant="outline" size="sm" className="text-[11px]">
                      Re-open Tool
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
