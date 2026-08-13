import React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#e6dfd3] bg-white p-6 shadow-sm dark:border-[#2b2c34] dark:bg-[#191a1f] backdrop-blur-sm",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
