"use client";

import { useRef, useState } from "react";
import { MAX_IMAGE_BYTES, MAX_IMAGE_COUNT } from "@/lib/imageValidation";
import type { ImageInput } from "@/lib/types";

export interface UploadedScreenshot {
  id: string;
  name: string;
  previewUrl: string;
  image: ImageInput;
}

interface ScreenshotUploadProps {
  items: UploadedScreenshot[];
  onChange: (next: UploadedScreenshot[]) => void;
  disabled?: boolean;
}

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_DIMENSION_PX = 1280;
const JPEG_QUALITY = 0.8;

function estimateBase64Bytes(base64: string): number {
  return Math.floor((base64.length * 3) / 4);
}

async function resizeImageToJpeg(file: File): Promise<{
  previewUrl: string;
  image: ImageInput;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error("Could not read this screenshot file."));
      element.src = objectUrl;
    });

    const maxSide = Math.max(img.naturalWidth, img.naturalHeight, 1);
    const scale = Math.min(1, MAX_DIMENSION_PX / maxSide);
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not prepare screenshot for upload.");
    }
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    let base64 = dataUrl.split(",")[1] ?? "";

    if (estimateBase64Bytes(base64) > MAX_IMAGE_BYTES) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.6);
      base64 = dataUrl.split(",")[1] ?? "";
    }

    if (!base64 || estimateBase64Bytes(base64) > MAX_IMAGE_BYTES) {
      throw new Error(
        "This screenshot is still over 1.5 MB after resizing. Please crop it or choose a smaller image."
      );
    }

    return {
      previewUrl: dataUrl,
      image: {
        mimeType: "image/jpeg",
        dataBase64: base64,
      },
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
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

  async function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    setUploadError(null);
    const availableSlots = MAX_IMAGE_COUNT - items.length;
    if (availableSlots <= 0) {
      setUploadError("You can attach up to 2 screenshots.");
      return;
    }

    const selected = Array.from(fileList).slice(0, availableSlots);
    if (fileList.length > availableSlots) {
      setUploadError("Up to 2 screenshots allowed; extra files were skipped.");
    }

    setProcessing(true);
    const added: UploadedScreenshot[] = [];

    for (const file of selected) {
      if (!ACCEPTED_TYPES.has(file.type)) {
        setUploadError(
          `"${file.name}" was skipped. Only JPEG, PNG, and WebP screenshots are supported.`
        );
        continue;
      }

      if (file.size > 15 * 1024 * 1024) {
        setUploadError(`"${file.name}" is too large to process in the browser.`);
        continue;
      }

      try {
        const resized = await resizeImageToJpeg(file);
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          previewUrl: resized.previewUrl,
          image: resized.image,
        });
      } catch (err) {
        setUploadError(
          err instanceof Error ? err.message : "Could not read that screenshot."
        );
      }
    }

    if (added.length > 0) {
      onChange([...items, ...added]);
    }
    setProcessing(false);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    await processFiles(event.target.files);
    event.target.value = "";
  }

  async function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled || processing || items.length >= MAX_IMAGE_COUNT) return;
    await processFiles(event.dataTransfer.files);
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
