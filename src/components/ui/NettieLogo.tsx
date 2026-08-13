import React from "react";

interface NettieLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function NettieLogo({ className = "", size = "md" }: NettieLogoProps) {
  const iconSizes = {
    sm: "w-7.5 h-7.5",
    md: "w-9 h-9",
    lg: "w-11 h-11",
  };
  const textSizes = {
    sm: "text-2xl sm:text-3xl",
    md: "text-3xl sm:text-4xl",
    lg: "text-4xl sm:text-5xl",
  };

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Geogrotesque Stylized Double Arch Emblem matching user image */}
      <svg
        className={`${iconSizes[size]} text-[#141517] dark:text-[#f4f0e6] shrink-0 transition-transform group-hover:scale-105`}
        viewBox="0 0 40 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Left tall leg arch curving down to middle leg, and middle curving out to lower right leg */}
        <path d="M 7,40 V 16 C 7,7 19,7 19,18 V 40 M 19,25 C 19,16 33,16 33,26 V 40" />
      </svg>

      {/* Geogrotesque Lowercase nettie. */}
      <span className={`font-semibold tracking-tight text-[#141517] dark:text-[#f4f0e6] font-['Outfit'] ${textSizes[size]}`}>
        nettie<span className="text-[#a38f6b] dark:text-[#d4c39c]">.</span>
      </span>
    </div>
  );
}
