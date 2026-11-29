"use client";

import React, { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import { Download, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { downloadFile } from "@/lib/utils";
import { buildQrPayload, type QrContentType, type WifiEncryption } from "@/lib/qr";

type QRType = QrContentType;

export function QrGeneratorTool() {
  const [qrType, setQrType] = useState<QRType>("url");
  const [content, setContent] = useState("https://example.com");

  // Type specific fields
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState<WifiEncryption>("WPA");

  const [cardName, setCardName] = useState("");
  const [cardPhone, setCardPhone] = useState("");
  const [cardEmail, setCardEmail] = useState("");

  const [fgColor, setFgColor] = useState("#09090b");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">("M");

  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvg, setQrSvg] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const payload = useMemo(
    () => buildQrPayload(qrType, { content, wifiSsid, wifiPass, wifiEnc, cardName, cardPhone, cardEmail }),
    [qrType, content, wifiSsid, wifiPass, wifiEnc, cardName, cardPhone, cardEmail]
  );

  useEffect(() => {
    let cancelled = false;
    if (!payload) {
      // Nothing to encode yet: clear any previous code rather than showing a stale one.
      Promise.resolve().then(() => {
        if (!cancelled) {
          setQrDataUrl("");
          setQrSvg("");
        }
      });
      return () => {
        cancelled = true;
      };
    }

    QRCode.toDataURL(payload, {
      width: 400,
      margin: 2,
      color: {
        dark: fgColor,
        light: bgColor,
      },
      errorCorrectionLevel: errorCorrection,
    })
      .then((url) => !cancelled && setQrDataUrl(url))
      .catch(() => {});

    QRCode.toString(payload, {
      type: "svg",
      color: {
        dark: fgColor,
        light: bgColor,
      },
      errorCorrectionLevel: errorCorrection,
    })
      .then((svg) => !cancelled && setQrSvg(svg))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [payload, fgColor, bgColor, errorCorrection]);

  const copyToClipboard = () => {
    void navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Input Configuration */}
      <div className="lg:col-span-7 space-y-6 bg-white dark:bg-coal border border-line dark:border-line-dark rounded-2xl p-6 shadow-2xs">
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
                aria-pressed={qrType === t.id}
                onClick={() => {
                  const next = t.id as QRType;
                  // Email/phone need fresh input; keep text when moving between URL and plain text.
                  if (next !== qrType && (next === "email" || next === "phone" || qrType === "email" || qrType === "phone")) {
                    setContent("");
                  }
                  setQrType(next);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                  qrType === t.id
                    ? "border-ink dark:border-ivory bg-ink dark:bg-ivory text-white dark:text-ink font-bold"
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
            <label htmlFor="qrgenerator-website-url-1" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Website URL
            </label>
            <input id="qrgenerator-website-url-1"
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-ink dark:focus:ring-ivory"
              placeholder="https://example.com"
            />
          </div>
        )}

        {qrType === "text" && (
          <div>
            <label htmlFor="qrgenerator-text-content-2" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Text Content
            </label>
            <textarea id="qrgenerator-text-content-2"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-ink dark:focus:ring-ivory"
              placeholder="Type any message or raw text here..."
            />
          </div>
        )}

        {qrType === "wifi" && (
          <div className="space-y-3">
            <div>
              <label htmlFor="qrgenerator-network-name-ssid-3" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Network Name (SSID)
              </label>
              <input id="qrgenerator-network-name-ssid-3"
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                placeholder="Home WiFi"
              />
            </div>
            <div>
              <label htmlFor="qrgenerator-password-4" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Password
              </label>
              <input id="qrgenerator-password-4"
                type="password"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                placeholder="Wi-Fi password"
                disabled={wifiEnc === "nopass"}
              />
            </div>
            <div>
              <label htmlFor="qr-wifi-security" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Security
              </label>
              <select
                id="qr-wifi-security"
                value={wifiEnc}
                onChange={(e) => setWifiEnc(e.target.value as WifiEncryption)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP (old)</option>
                <option value="nopass">No password</option>
              </select>
            </div>
          </div>
        )}

        {qrType === "vcard" && (
          <div className="space-y-3">
            <div>
              <label htmlFor="qrgenerator-full-name-5" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Full Name
              </label>
              <input id="qrgenerator-full-name-5"
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                placeholder="Jane Doe"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="qrgenerator-phone-6" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Phone
                </label>
                <input id="qrgenerator-phone-6"
                  type="text"
                  value={cardPhone}
                  onChange={(e) => setCardPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div>
                <label htmlFor="qrgenerator-email-7" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Email
                </label>
                <input id="qrgenerator-email-7"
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
            <label htmlFor="qrgenerator-foreground-color-8" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Foreground Color
            </label>
            <input id="qrgenerator-foreground-color-8"
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-full h-9 rounded-lg border border-zinc-300 dark:border-zinc-700 cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="qrgenerator-background-color-9" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Background Color
            </label>
            <input id="qrgenerator-background-color-9"
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-9 rounded-lg border border-zinc-300 dark:border-zinc-700 cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="qrgenerator-error-correction-10" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Error Correction
            </label>
            <select id="qrgenerator-error-correction-10"
              value={errorCorrection}
              onChange={(e) => setErrorCorrection(e.target.value as "L" | "M" | "Q" | "H")}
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
      <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-white dark:bg-coal border border-line dark:border-line-dark rounded-2xl shadow-2xs text-center space-y-6">
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- local data: preview, nothing to optimise
            <img src={qrDataUrl} alt="Generated QR code" className="w-56 h-56 object-contain rounded-xl" />
          ) : (
            <div className="w-56 h-56 flex items-center justify-center text-xs text-zinc-500">Enter content to generate a QR code</div>
          )}
        </div>

        <div className="flex gap-2 w-full">
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              downloadFile(qrDataUrl, "qrcode.png");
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
              downloadFile(blob, "qrcode.svg");
            }}
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" /> SVG
          </Button>

          <Button variant="ghost" size="md" onClick={copyToClipboard}>
            {copied ? <Check className="w-4 h-4 text-gold dark:text-gold-soft" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
