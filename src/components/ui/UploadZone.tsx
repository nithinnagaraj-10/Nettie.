"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, File, AlertCircle } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

interface UploadZoneProps {
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  onFilesSelected: (files: File[]) => void;
  label?: string;
  sublabel?: string;
  className?: string;
}

export function UploadZone({
  accept,
  multiple = false,
  maxSizeMB = 50,
  onFilesSelected,
  label = "Click or drag & drop files here",
  sublabel,
  className,
}: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = (filesList: FileList | null) => {
    if (!filesList || filesList.length === 0) return;
    setErrorMsg(null);

    const validFiles: File[] = [];
    const maxSizeBytes = maxSizeMB * 1024 * 1024;

    for (let i = 0; i < filesList.length; i++) {
      const file = filesList[i];
      if (file.size > maxSizeBytes) {
        setErrorMsg(`File "${file.name}" exceeds the maximum limit of ${maxSizeMB}MB.`);
        return;
      }
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      onFilesSelected(multiple ? validFiles : [validFiles[0]]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center p-8 sm:p-12 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 text-center select-none",
          isDragOver
            ? "border-[#141517] dark:border-zinc-300 bg-[#eee7db]/40 dark:bg-zinc-800/40 scale-[1.01]"
            : "border-[#e6dfd3] dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 hover:border-zinc-400 dark:hover:border-zinc-700 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/80"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => processFiles(e.target.files)}
          className="hidden"
        />

        <div className="w-16 h-16 mb-4 rounded-2xl bg-[#eee7db] dark:bg-[#252730] flex items-center justify-center text-zinc-900 dark:text-zinc-100 shadow-inner group-hover:scale-105 transition-transform">
          <UploadCloud className="w-8 h-8 text-zinc-800 dark:text-zinc-200" />
        </div>

        <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {label}
        </p>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          {sublabel ||
            `Supports ${accept || "all standard formats"} up to ${maxSizeMB}MB`}
        </p>
      </div>

      {errorMsg && (
        <div className="mt-3 flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
