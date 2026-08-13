"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import { Download, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

type QRType = "url" | "text" | "wifi" | "vcard" | "email" | "phone";

export function QrGeneratorTool() {
  const [qrType, setQrType] = useState<QRType>("url");
  const [content, setContent] = useState("https://nettie.app");

  // Type specific fields
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState("WPA");

  const [cardName, setCardName] = useState("");
  const [cardPhone, setCardPhone] = useState("");
  const [cardEmail, setCardEmail] = useState("");

  const [fgColor, setFgColor] = useState("#09090b");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">("M");

  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvg, setQrSvg] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const getPayload = (): string => {
    switch (qrType) {
      case "url":
      case "text":
        return content;
      case "wifi":
        return `WIFI:S:${wifiSsid};T:${wifiEnc};P:${wifiPass};;`;
      case "vcard":
        return `BEGIN:VCARD\nVERSION:3.0\nN:${cardName}\nTEL:${cardPhone}\nEMAIL:${cardEmail}\nEND:VCARD`;
      case "email":
        return `mailto:${content}`;
      case "phone":
        return `tel:${content}`;
      default:
        return content;
    }
  };

  useEffect(() => {
    const payload = getPayload();
    if (!payload) return;

    QRCode.toDataURL(payload, {
      width: 400,
      margin: 2,
      color: {
        dark: fgColor,
        light: bgColor,
      },
      errorCorrectionLevel: errorCorrection,
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});

    QRCode.toString(payload, {
      type: "svg",
      color: {
        dark: fgColor,
        light: bgColor,
      },
      errorCorrectionLevel: errorCorrection,
    })
      .then((svg) => setQrSvg(svg))
      .catch(() => {});
  }, [qrType, content, wifiSsid, wifiPass, wifiEnc, cardName, cardPhone, cardEmail, fgColor, bgColor, errorCorrection]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getPayload());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Input Configuration */}
      <div className="lg:col-span-7 space-y-6 bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl p-6 shadow-2xs">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            Data Type
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "url", label: "URL Link" },
              { id: "text", label: "Plain Text" },
              { id: "wifi", label: "Wi-Fi Network" },
              { id: "vcard", label: "vCard Contact" },
              { id: "email", label: "Email" },
              { id: "phone", label: "Phone Number" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setQrType(t.id as any)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                  qrType === t.id
                    ? "border-[#141517] dark:border-[#F4F0E6] bg-[#141517] dark:bg-[#F4F0E6] text-white dark:text-[#141517] font-bold"
                    : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Inputs */}
        {qrType === "url" && (
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Website URL
            </label>
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
              placeholder="https://example.com"
            />
          </div>
        )}

        {qrType === "text" && (
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Text Content
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#141517] dark:focus:ring-[#F4F0E6]"
              placeholder="Type any message or raw text here..."
            />
          </div>
        )}

        {qrType === "wifi" && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Network Name (SSID)
              </label>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                placeholder="Home WiFi"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Password
              </label>
              <input
                type="password"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                placeholder="WPA Password"
              />
            </div>
          </div>
        )}

        {qrType === "vcard" && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                placeholder="Jane Doe"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={cardPhone}
                  onChange={(e) => setCardPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={cardEmail}
                  onChange={(e) => setCardEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                  placeholder="jane@example.com"
                />
              </div>
            </div>
          </div>
        )}

        {/* Customization Options */}
        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Foreground Color
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-full h-9 rounded-lg border border-zinc-300 dark:border-zinc-700 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Background Color
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-9 rounded-lg border border-zinc-300 dark:border-zinc-700 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Error Correction
            </label>
            <select
              value={errorCorrection}
              onChange={(e) => setErrorCorrection(e.target.value as any)}
              className="w-full h-9 px-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
            >
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Right QR Display */}
      <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-white dark:bg-[#18191D] border border-[#E2DDD0] dark:border-[#25272D] rounded-2xl shadow-2xs text-center space-y-6">
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
          {qrDataUrl && (
            <img src={qrDataUrl} alt="Generated QR Code" className="w-56 h-56 object-contain rounded-xl" />
          )}
        </div>

        <div className="flex gap-2 w-full">
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              const a = document.createElement("a");
              a.href = qrDataUrl;
              a.download = "qrcode.png";
              a.click();
            }}
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" /> PNG
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={() => {
              const blob = new Blob([qrSvg], { type: "image/svg+xml" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "qrcode.svg";
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" /> SVG
          </Button>

          <Button variant="ghost" size="md" onClick={copyToClipboard}>
            {copied ? <Check className="w-4 h-4 text-[#9E8A63] dark:text-[#D4C39C]" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
