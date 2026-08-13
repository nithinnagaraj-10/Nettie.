import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Scale, Server, ShieldAlert, CheckCircle2, Lock, Cpu } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Architecture & Legal Compliance | NETTIE.",
  description:
    "Provable, human-readable privacy policy and global legal compliance matrix (GDPR, CCPA, DPDP). Learn how on-device WASM processing keeps your files private.",
};

export default function PrivacyPage() {
  return (
    <div className="space-y-10 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="space-y-4 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F4F0E6] dark:bg-zinc-800 text-[#141517] dark:text-[#F4F0E6] border border-[#E2DDD0] dark:border-zinc-700">
          <ShieldCheck className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
          <span>Provable Privacy Guarantee</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
          Privacy Architecture & Legal Compliance
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
          Never make a claim the architecture can&apos;t prove. Here is exactly how your data is handled across every tool on NETTIE..
        </p>
      </div>

      {/* 1. Plain-Language Summary */}
      <section className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          1. Plain-Language Summary
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-5 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 space-y-2">
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
              What we collect
            </h4>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-xs">
              Anonymous, aggregate, self-hosted usage counters only — things like <em>tool opened</em>, <em>job completed</em>, <em>processing duration</em>. Collected on our own infrastructure, never sent to a third-party analytics vendor, and never linked to a person, an email, or a file.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 space-y-2">
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 text-sm">
              <Lock className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
              What we NEVER collect
            </h4>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-xs">
              File contents, document text, images, passwords, calculator inputs, JSON or SQL you paste in, or camera streams. If a job fails, our error logs contain technical failure details only — never your data.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Data Processing Classification Matrix */}
      <section className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            2. Data Processing Classification Matrix
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
            Every tool on NETTIE. falls into exactly one of three tiers. Here&apos;s the complete map — all 23 tools, no exceptions.
          </p>
        </div>

        <div className="space-y-4">
          {/* Class A */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517]">
                CLASS A — FULLY LOCAL
              </span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" /> 100% in-browser execution
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Data never touches a server. Runs on Web Workers, HTML Canvas, WebAssembly, and local JavaScript memory only.
            </p>
            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-[#E2DDD0] dark:border-zinc-700/80 text-[11px] font-mono text-zinc-800 dark:text-zinc-200 leading-relaxed">
              Merge PDF · Split PDF · Compress PDF · Image → PDF · PDF → JPG · JPG → PDF · Image Compressor · Image Resizer · QR Generator · QR Scanner · Word Counter · Text Formatter · GST Calculator · EMI Calculator · Percentage Calculator · Age Calculator · Unit Converter · JSON Formatter · JSON → CSV · SQL Formatter
            </div>
          </div>

          {/* Class B */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517]">
                CLASS B — LOCAL-FIRST
              </span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm">
                On-device WASM engine, sandboxed fallback only when needed
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              We always attempt processing in your browser first, using on-device machine learning models (ONNX) and WASM. If your device genuinely can&apos;t run it, the job falls back to a self-hosted, isolated container built for that single operation — never a third-party API — and the file is purged the instant the job completes.
            </p>
            <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-[#E2DDD0] dark:border-zinc-700/80 text-[11px] font-mono text-zinc-800 dark:text-zinc-200">
              Background Remover · PDF → Word · Word → PDF
            </div>
          </div>

          {/* Class C */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 space-y-3">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#141517] text-white dark:bg-[#F4F0E6] dark:text-[#141517]">
                CLASS C — SERVER-REQUIRED
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              NETTIE. currently has no tool that requires mandatory server-side processing for every user. If that changes, this section will name the tool, explain exactly why local processing wasn&apos;t possible, and describe the same isolation-and-auto-delete handling used for Class B fallbacks — before the tool goes live, not after.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Illegal Content Policy & CSAM Detection Disclosure */}
      <section className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="flex items-center gap-3 text-zinc-900 dark:text-zinc-100">
          <ShieldAlert className="w-6 h-6 text-[#9E8A63] dark:text-[#D4C39C] shrink-0" />
          <h2 className="text-xl font-bold">
            3. Illegal Content Policy & CSAM Detection Disclosure
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          NETTIE. maintains a zero-tolerance policy for Child Sexual Abuse Material (CSAM) and other illegal content. This is the one deliberate exception to &quot;we don&apos;t look at your files,&quot; and we want to be upfront about exactly what it means.
        </p>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Images sent to Class B server-side fallback are checked against automated, industry-standard perceptual hash matching (the same class of technology used across the tech industry, comparable to PhotoDNA) <em>before</em> any processing happens. Files processed entirely in your browser under Class A or the local path of Class B are never seen by us at all — there&apos;s nothing to check.
        </p>

        <div className="p-5 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 text-xs space-y-2 text-zinc-700 dark:text-zinc-300">
          <p>• <strong>Data retention on a match:</strong> only the statutory minimum — a timestamp and the cryptographic hash hit — is retained, solely to fulfill mandatory legal reporting obligations (such as reporting to NCMEC in the US). Nothing else about your session is kept.</p>
          <p>• <strong>Strict scope:</strong> this check exists for one legal purpose. It is never used for profiling, marketing, or any commercial purpose, and it never runs on anything processed locally.</p>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Full policy details, including how to appeal a mistaken flag, are on our{" "}
          <Link href="/acceptable-use" className="font-bold underline text-[#9E8A63] dark:text-[#D4C39C] hover:text-zinc-900 dark:hover:text-zinc-100">
            Acceptable Use Policy
          </Link>.
        </p>
      </section>

      {/* 4. Global Legal Compliance Matrix */}
      <section className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="flex items-center gap-3">
          <Scale className="w-6 h-6 text-[#9E8A63] dark:text-[#D4C39C]" />
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            4. Global Legal Compliance Matrix
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold">
                <th className="py-3 px-4">Jurisdiction / Regulation</th>
                <th className="py-3 px-4">Legal Requirement</th>
                <th className="py-3 px-4">NETTIE. Architecture Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-zinc-700 dark:text-zinc-300">
              <tr>
                <td className="py-3.5 px-4 font-bold">EU GDPR / UK GDPR</td>
                <td className="py-3.5 px-4">Data minimization and erasure</td>
                <td className="py-3.5 px-4">Class A tools keep data in client memory only. Class B server fallback purges files immediately after the job completes.</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold">California CCPA / CPRA</td>
                <td className="py-3.5 px-4">Right to opt out of sale</td>
                <td className="py-3.5 px-4">We don&apos;t sell user data. There is no ad network or data broker integration anywhere in the product.</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold">India DPDP Act (2023)</td>
                <td className="py-3.5 px-4">Purpose limitation</td>
                <td className="py-3.5 px-4">Data is processed solely for the operation you initiated, and discarded the moment that operation ends.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">
          We built to this strictest common baseline everywhere, so your protections don&apos;t depend on where you&apos;re browsing from.
        </p>
      </section>

      {/* 5. Third-Party Dependency Registry */}
      <section className="bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="flex items-center gap-3">
          <Server className="w-6 h-6 text-[#9E8A63] dark:text-[#D4C39C]" />
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            5. Third-Party Dependency Registry
          </h2>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          NETTIE. uses no third-party advertising, analytics-tracking, or session-recording services. Every external dependency on this list exists to run the product itself — nothing here profiles you.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold">
                <th className="py-3 px-4">Dependency</th>
                <th className="py-3 px-4">Purpose</th>
                <th className="py-3 px-4">What it can see</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-zinc-700 dark:text-zinc-300">
              <tr>
                <td className="py-3.5 px-4 font-bold">Hosting infrastructure (static edge CDN)</td>
                <td className="py-3.5 px-4">Delivers the app&apos;s JavaScript and WASM bundles to your browser</td>
                <td className="py-3.5 px-4">Nothing — it serves code, not your files</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold">Self-hosted conversion containers</td>
                <td className="py-3.5 px-4">Powers the Class B fallback for Background Remover, PDF → Word, Word → PDF</td>
                <td className="py-3.5 px-4">Only the single file being processed, only for the duration of that job</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold">First-party, self-hosted usage counters</td>
                <td className="py-3.5 px-4">Aggregate, anonymous product metrics (see Section 1)</td>
                <td className="py-3.5 px-4">Event names and durations only — never file contents, never linked to a person</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-2xl bg-[#F4F0E6]/50 dark:bg-zinc-800/50 border border-[#E2DDD0] dark:border-zinc-700/80 text-xs text-zinc-800 dark:text-zinc-200">
          <strong>Explicitly not on this list, and never will be:</strong> third-party ad networks, third-party analytics vendors, session replay tools, fingerprinting scripts, or social widgets.
        </div>
      </section>
    </div>
  );
}
