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

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    setUploadError(null);
    const availableSlots = MAX_IMAGE_COUNT - items.length;
    if (availableSlots <= 0) {
      setUploadError("You can attach up to 2 screenshots.");
      event.target.value = "";
      return;
    }

    const selected = Array.from(fileList).slice(0, availableSlots);
    if (fileList.length > availableSlots) {
      setUploadError("Only up to 2 screenshots are allowed; extras were skipped.");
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
          err instanceof Error
            ? err.message
            : "Could not read that screenshot."
        );
      }
    }

    if (added.length > 0) {
      onChange([...items, ...added]);
    }
    setProcessing(false);
    event.target.value = "";
  }

  function removeItem(id: string) {
    setUploadError(null);
    onChange(items.filter((item) => item.id !== id));
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 space-y-3">
      <div>
        <label
          htmlFor="screenshot-upload-input"
          className="text-lg font-bold text-slate-50"
        >
          Add screenshots (optional)
        </label>
        <p className="text-sm text-slate-300">
          Up to 2 screenshots (JPEG, PNG, or WebP, max 1.5 MB each after
          automatic resize).
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          id="screenshot-upload-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={disabled || processing || items.length >= MAX_IMAGE_COUNT}
          onChange={handleFileChange}
          className="sr-only"
        />
        <button
          type="button"
          disabled={disabled || processing || items.length >= MAX_IMAGE_COUNT}
          onClick={() => inputRef.current?.click()}
          className="min-h-12 rounded-lg border border-slate-500 bg-slate-800 px-4 py-2.5 text-base font-semibold text-slate-100 hover:border-sky-400 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {processing
            ? "Preparing screenshot…"
            : items.length >= MAX_IMAGE_COUNT
            ? "2 of 2 screenshots added"
            : "Choose screenshot"}
        </button>
        <span className="text-sm text-slate-300">
          {items.length} / {MAX_IMAGE_COUNT} attached
        </span>
      </div>

      {uploadError && (
        <p role="alert" className="text-sm font-medium text-amber-300">
          {uploadError}
        </p>
      )}

      {items.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2" aria-label="Attached screenshots">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-950 p-2.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={`Screenshot preview: ${item.name}`}
                  className="h-14 w-14 shrink-0 rounded border border-slate-700 object-cover"
                />
                <span className="truncate text-sm text-slate-200">
                  {item.name}
                </span>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.name}`}
                className="min-h-12 shrink-0 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-50"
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
