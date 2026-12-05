"use client";

import { useRef, useState } from "react";
import {
  processSelectedScreenshots,
  type ProcessedScreenshot,
} from "@/lib/imageResize";
import { MAX_IMAGE_COUNT } from "@/lib/imageValidation";

export type UploadedScreenshot = ProcessedScreenshot;

interface ScreenshotUploadProps {
  items: UploadedScreenshot[];
  onChange: (next: UploadedScreenshot[]) => void;
  disabled?: boolean;
}

export function ScreenshotUpload({
  items,
  onChange,
  disabled,
}: ScreenshotUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  async function handleFiles(fileList: FileList | null) {
    setUploadError(null);
    setProcessing(true);
    const { added, error } = await processSelectedScreenshots(
      fileList,
      items.length
    );
    if (error) setUploadError(error);
    if (added.length > 0) onChange([...items, ...added]);
    setProcessing(false);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    await handleFiles(event.target.files);
    event.target.value = "";
  }

  async function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled || processing || items.length >= MAX_IMAGE_COUNT) return;
    await handleFiles(event.dataTransfer.files);
  }

  function removeItem(id: string) {
    setUploadError(null);
    onChange(items.filter((item) => item.id !== id));
  }

  const limitReached = items.length >= MAX_IMAGE_COUNT;

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor="screenshot-upload-input"
          className="text-base font-bold tracking-tight text-[#F1F5F9]"
        >
          Add screenshots (optional)
        </label>
        <span className="text-xs text-[#94A3B8]">
          {items.length} / {MAX_IMAGE_COUNT}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !limitReached) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-[12px] border border-dashed p-4 transition-colors ${
          isDragging
            ? "border-[#3B82F6] bg-[#3B82F6]/10"
            : "border-[#24314F] bg-[#0B1220]"
        }`}
      >
        <input
          ref={inputRef}
          id="screenshot-upload-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={disabled || processing || limitReached}
          onChange={handleFileChange}
          className="sr-only"
        />

        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[#24314F] bg-[#16213A] text-[#3B82F6]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
              />
            </svg>
          </span>

          <div className="flex-1 space-y-0.5">
            <p className="text-sm font-medium text-[#F1F5F9]">
              {processing
                ? "Preparing screenshot…"
                : limitReached
                ? "Maximum 2 screenshots attached"
                : "Upload or drop screenshots here"}
            </p>
            <p className="text-xs text-[#94A3B8]">
              JPEG, PNG, or WebP · Max 2 images · Max 1.5 MB each
            </p>
          </div>

          <button
            type="button"
            disabled={disabled || processing || limitReached}
            onClick={() => inputRef.current?.click()}
            className="min-h-12 shrink-0 rounded-[12px] border border-[#24314F] bg-[#16213A] px-4 py-2 text-sm font-semibold text-[#F1F5F9] hover:border-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {limitReached ? "2 / 2 added" : "Browse files"}
          </button>
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs font-medium text-[#F59E0B]">
          {uploadError}
        </p>
      )}

      {items.length > 0 && (
        <ul
          className="grid gap-2.5 sm:grid-cols-2"
          aria-label="Attached screenshots"
        >
          {items.map((item) => (
            <li
              key={item.id}
              className="ss-raised flex items-center justify-between gap-2.5 p-2"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={`Screenshot preview: ${item.name}`}
                  className="h-12 w-12 shrink-0 rounded-[8px] border border-[#24314F] object-cover"
                />
                <span className="truncate text-xs font-medium text-[#F1F5F9]">
                  {item.name}
                </span>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.name}`}
                className="min-h-12 shrink-0 rounded-[10px] border border-[#24314F] bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] hover:border-[#EF4444] disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
