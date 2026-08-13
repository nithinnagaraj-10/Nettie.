"use client";

import React, { useState } from "react";
import { Mail, Check, Copy, MessageSquare, ArrowUpRight, X, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ReachOutCardProps {
  email?: string;
}

export function ReachOutCard({ email = "support@nettie.app" }: ReachOutCardProps) {
  const [copied, setCopied] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("Question regarding NETTIE Privacy & Policies");
  const [message, setMessage] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${message}`
    )}`;
    window.location.href = mailtoUrl;
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      setIsModalOpen(false);
    }, 2500);
  };

  return (
    <>
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] shadow-2xs space-y-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#9E8A63] dark:text-[#D4C39C] uppercase tracking-wider">
            <MessageSquare className="w-4 h-4" />
            <span>Direct Transparency Channel</span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
            Questions this page didn&apos;t answer?
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Reach out — we&apos;d rather explain it plainly than bury it in fine print. Our engineering & privacy team responds directly to <strong className="text-zinc-900 dark:text-zinc-100">{email}</strong>.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
          <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)} className="w-full sm:w-auto">
            <Mail className="w-4 h-4 mr-2" /> Reach Out Now
            <ArrowUpRight className="w-3.5 h-3.5 ml-1 opacity-70" />
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={handleCopyEmail}
            className="w-full sm:w-auto"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-1.5 text-[#9E8A63] dark:text-[#D4C39C]" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-1.5" /> Copy Email
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Interactive Reach Out Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#18191D] rounded-3xl border border-[#E2DDD0] dark:border-[#25272D] shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#F4F0E6] dark:bg-zinc-800 text-[#141517] dark:text-[#F4F0E6]">
                  <Mail className="w-5 h-5 text-[#9E8A63] dark:text-[#D4C39C]" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                    Reach Out to NETTIE Team
                  </h4>
                  <p className="text-xs text-zinc-500">Direct response via {email}</p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {sentSuccess ? (
              <div className="p-8 text-center space-y-3 bg-[#F4F0E6]/60 dark:bg-zinc-800/60 rounded-2xl border border-[#E2DDD0] dark:border-zinc-700">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] mb-2">
                  <Check className="w-6 h-6" />
                </div>
                <h5 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Opening Your Email Client...</h5>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Your message has been formatted for <span className="font-bold">{email}</span>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendMailto} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                      Your Email
                    </label>
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Message / Question
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your question or feedback in plain terms..."
                    className="w-full p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                    <ShieldCheck className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" />
                    <span>Never shared or tracked</span>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm" type="submit">
                      <Send className="w-3.5 h-3.5 mr-1.5" /> Send Inquiry
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
