import React from "react";

interface NettieToolmarkProps {
  slug: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Proprietary NETTIE TOOLMARKS System
 * Custom geometric vector glyphs for every tool, sharing identical stroke weight,
 * geometry, brand proportions, and optical balance.
 */
export function NettieToolmark({ slug, className = "", size = "md" }: NettieToolmarkProps) {
  const sizeMap = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-7 h-7",
  };

  const currentSize = sizeMap[size];

  const renderGlyph = () => {
    switch (slug) {
      case "translate":
        return (
          <g>
            <rect x="4" y="5" width="15" height="13" rx="3" strokeWidth="2" />
            <path d="M 8,9 H 15 M 11.5,9 C 11.5,12 10,14 8,15 M 10,12 C 11,13.5 13,14.5 15,15" strokeWidth="1.6" />
            <rect x="13" y="14" width="15" height="13" rx="3" strokeWidth="2" />
            <path d="M 17,24 L 20.5,17 L 24,24 M 18.2,21.5 H 22.8" strokeWidth="1.6" />
          </g>
        );
      case "understand":
        return (
          <g>
            <path d="M 16,4 C 10.5,4 7,8 7,12.5 C 7,16 9,18 10.5,19.5 C 11.5,20.5 12,21.5 12,23 H 20 C 20,21.5 20.5,20.5 21.5,19.5 C 23,18 25,16 25,12.5 C 25,8 21.5,4 16,4 Z" strokeWidth="2" />
            <path d="M 12.5,27 H 19.5 M 14,30 H 18" strokeWidth="2" />
            <path d="M 13,12.5 L 15.2,14.7 L 19.5,10.4" strokeWidth="1.8" />
          </g>
        );
      case "merge-pdf":
        return (
          <g>
            <rect x="6" y="8" width="12" height="16" rx="2" strokeWidth="2" />
            <rect x="14" y="16" width="12" height="16" rx="2" strokeWidth="2" />
            <path d="M 12,20 L 16,20" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case "split-pdf":
        return (
          <g>
            <rect x="6" y="6" width="20" height="28" rx="3" strokeWidth="2" />
            <line x1="6" y1="20" x2="26" y2="20" strokeWidth="2" strokeDasharray="2 2" />
          </g>
        );
      case "compress-pdf":
        return (
          <g>
            <rect x="7" y="6" width="18" height="28" rx="3" strokeWidth="2" />
            <path d="M 12,14 L 16,18 L 20,14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 12,26 L 16,22 L 20,26" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "pdf-to-word":
        return (
          <g>
            <rect x="6" y="6" width="14" height="20" rx="2" strokeWidth="2" />
            <path d="M 20,20 L 23,28 L 26,22 L 29,28 L 32,20" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "word-to-pdf":
        return (
          <g>
            <path d="M 6,12 L 9,20 L 12,14 L 15,20 L 18,12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="20" y="8" width="14" height="20" rx="2" strokeWidth="2" />
          </g>
        );
      case "image-to-pdf":
      case "jpg-to-pdf":
        return (
          <g>
            <rect x="6" y="8" width="14" height="12" rx="2" strokeWidth="2" />
            <circle cx="10" cy="12" r="1.5" fill="currentColor" />
            <rect x="18" y="14" width="14" height="18" rx="2" strokeWidth="2" />
          </g>
        );
      case "pdf-to-jpg":
        return (
          <g>
            <rect x="6" y="6" width="14" height="18" rx="2" strokeWidth="2" />
            <rect x="18" y="18" width="14" height="12" rx="2" strokeWidth="2" />
            <circle cx="22" cy="22" r="1.5" fill="currentColor" />
          </g>
        );
      case "image-compressor":
        return (
          <g>
            <rect x="6" y="6" width="20" height="20" rx="3" strokeWidth="2" />
            <path d="M 12,16 L 16,12 L 20,16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "image-resizer":
        return (
          <g>
            <rect x="6" y="6" width="20" height="20" rx="3" strokeWidth="2" strokeDasharray="3 3" />
            <rect x="4" y="4" width="4" height="4" rx="1" fill="currentColor" />
            <rect x="24" y="24" width="4" height="4" rx="1" fill="currentColor" />
          </g>
        );
      case "background-remover":
        return (
          <g>
            <circle cx="16" cy="12" r="4" strokeWidth="2" />
            <path d="M 8,26 C 8,20 12,18 16,18 C 20,18 24,20 24,26" strokeWidth="2" />
            <line x1="4" y1="4" x2="28" y2="28" strokeWidth="2" strokeDasharray="2 2" />
          </g>
        );
      case "qr-generator":
        return (
          <g>
            <rect x="6" y="6" width="8" height="8" rx="1.5" strokeWidth="2" />
            <rect x="18" y="6" width="8" height="8" rx="1.5" strokeWidth="2" />
            <rect x="6" y="18" width="8" height="8" rx="1.5" strokeWidth="2" />
            <rect x="18" y="18" width="4" height="4" fill="currentColor" />
            <rect x="23" y="23" width="3" height="3" fill="currentColor" />
          </g>
        );
      case "qr-scanner":
        return (
          <g>
            <path d="M 6,11 V 8 C 6,6.8 6.8,6 8,6 H 11" strokeWidth="2" strokeLinecap="round" />
            <path d="M 21,6 H 24 C 25.2,6 26,6.8 26,8 V 11" strokeWidth="2" strokeLinecap="round" />
            <path d="M 6,21 V 24 C 6,25.2 6.8,26 8,26 H 11" strokeWidth="2" strokeLinecap="round" />
            <path d="M 21,26 H 24 C 25.2,26 26,25.2 26,24 V 21" strokeWidth="2" strokeLinecap="round" />
            <rect x="12" y="12" width="8" height="8" rx="1" fill="currentColor" />
          </g>
        );
      case "word-counter":
        return (
          <g>
            <text x="6" y="20" fontFamily="sans-serif" fontSize="13" fontWeight="bold" fill="currentColor" stroke="none">Aa</text>
            <line x1="6" y1="24" x2="26" y2="24" strokeWidth="2" strokeDasharray="2 2" />
          </g>
        );
      case "text-formatter":
        return (
          <g>
            <line x1="6" y1="8" x2="26" y2="8" strokeWidth="2" strokeLinecap="round" />
            <line x1="6" y1="14" x2="20" y2="14" strokeWidth="2" strokeLinecap="round" />
            <line x1="6" y1="20" x2="24" y2="20" strokeWidth="2" strokeLinecap="round" />
            <line x1="6" y1="26" x2="16" y2="26" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case "gst-calculator":
      case "percentage-calculator":
        return (
          <g>
            <text x="5" y="18" fontFamily="sans-serif" fontSize="12" fontWeight="bold" fill="currentColor" stroke="none">%</text>
            <rect x="4" y="4" width="24" height="24" rx="4" strokeWidth="2" />
          </g>
        );
      case "emi-calculator":
        return (
          <g>
            <text x="5" y="16" fontFamily="sans-serif" fontSize="11" fontWeight="bold" fill="currentColor" stroke="none">₹</text>
            <rect x="16" y="18" width="2" height="8" rx="0.5" fill="currentColor" />
            <rect x="20" y="14" width="2" height="12" rx="0.5" fill="currentColor" />
            <rect x="24" y="10" width="2" height="16" rx="0.5" fill="currentColor" />
          </g>
        );
      case "age-calculator":
        return (
          <g>
            <rect x="6" y="6" width="20" height="20" rx="3" strokeWidth="2" />
            <line x1="6" y1="12" x2="26" y2="12" strokeWidth="2" />
            <circle cx="18" cy="20" r="3" strokeWidth="1.5" />
          </g>
        );
      case "unit-converter":
        return (
          <g>
            <line x1="6" y1="8" x2="6" y2="24" strokeWidth="2" strokeLinecap="round" />
            <line x1="26" y1="8" x2="26" y2="24" strokeWidth="2" strokeLinecap="round" />
            <path d="M 10,16 H 22 M 13,12 L 9,16 L 13,20 M 19,12 L 23,16 L 19,20" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case "json-formatter":
      case "json-to-csv":
      case "sql-formatter":
        return (
          <g>
            <path d="M 11,8 C 11,6 9,5 7,5 V 16 C 9,16 11,16 11,17 C 11,18 9,18 7,18 V 27 C 9,27 11,26 11,24" strokeWidth="2" strokeLinecap="round" />
            <path d="M 21,8 C 21,6 23,5 25,5 V 16 C 23,16 21,16 21,17 C 21,18 23,18 25,18 V 27 C 23,27 21,26 21,24" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g>
            <rect x="6" y="6" width="20" height="20" rx="3" strokeWidth="2" />
            <circle cx="16" cy="16" r="3" fill="currentColor" />
          </g>
        );
    }
  };

  return (
    <svg
      className={`${currentSize} text-gold dark:text-gold-soft shrink-0 ${className}`}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {renderGlyph()}
    </svg>
  );
}
