"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { UploadCloud, AlertCircle } from "lucide-react";
import { cn, fileMatchesAccept } from "@/lib/utils";

interface UploadZoneProps {
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  onFilesSelected: (files: File[]) => void;
  label?: string;
  sublabel?: string;
  className?: string;
}

/** Only the most recently mounted zone receives page-wide drops. */
const zoneStack: string[] = [];

/** Human-friendly list of extensions from an accept string, e.g. "PDF, DOCX". */
function describeAccept(accept?: string) {
  if (!accept) return "all standard formats";
  const exts = accept
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.startsWith("."))
    .map((s) => s.slice(1).toUpperCase());
  return exts.length ? Array.from(new Set(exts)).join(", ") : "supported files";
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
  const hintId = useId();
  const errorId = useId();

  const processFiles = (filesList: FileList | null) => {
    if (!filesList || filesList.length === 0) return;
    setErrorMsg(null);

    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    const candidates = multiple ? Array.from(filesList) : [filesList[0]];
    const valid: File[] = [];
    const problems: string[] = [];

    for (const file of candidates) {
      if (!fileMatchesAccept(file, accept)) problems.push(`"${file.name}" isn't a supported file type (${describeAccept(accept)}).`);
      else if (file.size > maxSizeBytes) problems.push(`"${file.name}" is larger than the ${maxSizeMB}MB limit.`);
      else if (file.size === 0) problems.push(`"${file.name}" is empty.`);
      else valid.push(file);
    }

    if (problems.length) setErrorMsg(problems.join(" "));
    if (valid.length) onFilesSelected(valid);
    // Allow choosing the same file again later.
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openPicker = () => fileInputRef.current?.click();

  // Let people drop files anywhere on the page, not just on the box.
  const [pageDrag, setPageDrag] = useState(false);
  const processRef = useRef(processFiles);
  useEffect(() => {
    processRef.current = processFiles;
  });
  useEffect(() => {
    zoneStack.push(hintId);
    let depth = 0;
    const isTop = () => zoneStack[zoneStack.length - 1] === hintId;
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const onEnter = (e: DragEvent) => {
      if (!isTop() || !hasFiles(e)) return;
      depth++;
      setPageDrag(true);
    };
    const onLeave = (e: DragEvent) => {
      if (!isTop() || !hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setPageDrag(false);
    };
    const onOver = (e: DragEvent) => {
      if (isTop() && hasFiles(e)) e.preventDefault();
    };
    const onDrop = (e: DragEvent) => {
      if (!isTop() || !hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setPageDrag(false);
      processRef.current(e.dataTransfer?.files ?? null);
    };
    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("dragover", onOver);
    window.addEventListener("drop", onDrop);
    return () => {
      zoneStack.splice(zoneStack.indexOf(hintId), 1);
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [hintId]);

  return (
    <div className={cn("w-full", className)}>
      <div
        role="button"
        tabIndex={0}
        aria-describedby={errorMsg ? `${hintId} ${errorId}` : hintId}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(false);
          processFiles(e.dataTransfer.files);
        }}
        className={cn(
          "relative flex flex-col items-center justify-center p-8 sm:p-12 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 text-center select-none",
          isDragOver
            ? "border-ink dark:border-zinc-300 bg-sand/60 dark:bg-zinc-800/40 scale-[1.01]"
            : "border-line dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 hover:border-zinc-400 dark:hover:border-zinc-700 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/80"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => processFiles(e.target.files)}
          className="hidden"
          tabIndex={-1}
          aria-hidden="true"
        />

        <div className="w-16 h-16 mb-4 rounded-2xl bg-sand dark:bg-zinc-800 flex items-center justify-center shadow-inner">
          <UploadCloud className="w-8 h-8 text-zinc-800 dark:text-zinc-200" aria-hidden="true" />
        </div>

        <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>

        <p id={hintId} className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          {sublabel ?? "Processed on your device — never uploaded."} {describeAccept(accept)} · up to {maxSizeMB}MB
          {multiple ? " each" : ""}
        </p>
      </div>

      {pageDrag && (
        <div className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center bg-ivory/80 dark:bg-night/80 backdrop-blur-sm fade-up">
          <div className="rounded-2xl border-2 border-dashed border-ink dark:border-ivory px-10 py-8 text-center">
            <UploadCloud className="w-8 h-8 mx-auto text-ink dark:text-ivory" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-ink dark:text-ivory">Drop to add {multiple ? "files" : "your file"}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          id={errorId}
          role="alert"
          className="mt-3 flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
