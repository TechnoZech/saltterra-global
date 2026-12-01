"use client";

import { FileText, ImagePlus, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/Spinner";
import { cn, formatBytes } from "@/lib/utils";
import type { FileRef } from "@/types";

export type UploadKind = "product-image" | "spec-sheet" | "certificate" | "shipment-image" | "logo";

const ACCEPT: Record<UploadKind, string> = {
  "product-image": "image/jpeg,image/png,image/webp",
  "shipment-image": "image/jpeg,image/png,image/webp",
  logo: "image/jpeg,image/png,image/webp",
  "spec-sheet": "application/pdf",
  certificate: "application/pdf,image/jpeg,image/png,image/webp",
};

const HINT: Record<UploadKind, string> = {
  "product-image": "JPG, PNG or WebP · up to 5 MB",
  "shipment-image": "JPG, PNG or WebP · up to 5 MB",
  logo: "PNG or WebP with transparent background recommended · up to 5 MB",
  "spec-sheet": "PDF · up to 10 MB",
  certificate: "PDF, JPG, PNG or WebP · up to 10 MB",
};

/** Uploads one file via XHR so progress can be shown. Resolves with the stored file reference. */
export function uploadFile(file: File, kind: UploadKind, onProgress?: (pct: number) => void): Promise<FileRef> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      const body = xhr.response as { ok: boolean; data?: FileRef; error?: string } | null;
      if (xhr.status >= 200 && xhr.status < 300 && body?.ok && body.data) resolve(body.data);
      else reject(new Error(body?.error || `Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    const form = new FormData();
    form.append("file", file);
    form.append("kind", kind);
    xhr.send(form);
  });
}

/** Removes a file that was uploaded in this session but never saved to a record. */
export async function discardUpload(key: string) {
  try {
    await fetch("/api/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
      credentials: "same-origin",
    });
  } catch {
    // best effort
  }
}

export function UploadDropzone({
  kind,
  multiple = false,
  onUploaded,
  label,
  disabled,
  compact = false,
}: {
  kind: UploadKind;
  multiple?: boolean;
  onUploaded: (ref: FileRef) => void;
  label?: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  async function handleFiles(list: FileList | null) {
    if (!list?.length) return;
    const files = Array.from(list).slice(0, multiple ? 12 : 1);
    for (const file of files) {
      setProgress(0);
      try {
        const ref = await uploadFile(file, kind, setProgress);
        onUploaded(ref);
      } catch (err) {
        toast.error((err as Error).message);
      }
    }
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const busy = progress !== null;
  const Icon = kind === "spec-sheet" || kind === "certificate" ? Upload : ImagePlus;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled && !busy) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled && !busy) void handleFiles(e.dataTransfer.files);
      }}
      className={cn(
        "relative flex flex-col items-center justify-center rounded-md border-2 border-dashed text-center transition-colors",
        compact ? "px-4 py-5" : "px-6 py-8",
        dragging ? "border-navy-700 bg-navy-50" : "border-navy-900/15 bg-salt hover:border-navy-900/30",
        (disabled || busy) && "opacity-80",
      )}
    >
      {busy ? (
        <div className="w-full max-w-xs">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-navy-900">
            <Spinner /> Uploading… {progress}%
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-navy-900/10">
            <div className="h-full bg-navy-700 transition-[width]" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <>
          <Icon className="h-6 w-6 text-navy-700" aria-hidden />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="mt-2 text-sm font-semibold text-navy-800 underline-offset-2 hover:underline disabled:no-underline"
          >
            {label ?? (multiple ? "Upload files" : "Upload a file")}
          </button>
          <p className="mt-1 text-xs text-muted">or drag and drop · {HINT[kind]}</p>
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT[kind]}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void handleFiles(e.target.files)}
      />
    </div>
  );
}

/** Thumbnail grid for uploaded images with remove and reorder (first image is the cover). */
export function ImageList({
  images,
  onChange,
  onRemove,
}: {
  images: FileRef[];
  onChange: (images: FileRef[]) => void;
  onRemove?: (ref: FileRef) => void;
}) {
  if (images.length === 0) return null;
  return (
    <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {images.map((img, i) => (
        <li key={img.key} className="group relative overflow-hidden rounded border border-navy-900/10 bg-mist">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.url} alt={img.alt || ""} className="aspect-[4/3] w-full object-cover" />
          {i === 0 && (
            <span className="absolute top-2 left-2 rounded bg-navy-900/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cover</span>
          )}
          <div className="flex items-center justify-between gap-1 border-t border-navy-900/10 bg-white px-1.5 py-1">
            <button
              type="button"
              disabled={i === 0}
              onClick={() => onChange([img, ...images.filter((_, k) => k !== i)])}
              className="rounded px-1.5 py-1 text-[11px] font-semibold text-navy-800 hover:bg-navy-50 disabled:opacity-35"
            >
              Make cover
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(images.filter((_, k) => k !== i));
                onRemove?.(img);
              }}
              className="rounded p-1 text-red-700 hover:bg-red-50"
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Displays a single attached document (PDF or image) with replace/remove actions. */
export function AttachedFile({ file, onRemove }: { file: FileRef; onRemove: () => void }) {
  const isPdf = file.mimeType === "application/pdf";
  return (
    <div className="flex items-center gap-3 rounded border border-navy-900/12 bg-white p-3">
      {isPdf ? (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-red-50 text-red-700">
          <FileText className="h-6 w-6" aria-hidden />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={file.url} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <a href={file.url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-semibold text-navy-900 hover:underline">
          {file.fileName || "Uploaded file"}
        </a>
        <p className="text-xs text-muted">{file.size ? formatBytes(file.size) : ""}</p>
      </div>
      <button type="button" onClick={onRemove} className="rounded p-2 text-red-700 hover:bg-red-50" aria-label="Remove file">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
