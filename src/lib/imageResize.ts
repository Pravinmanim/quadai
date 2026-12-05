import { MAX_IMAGE_BYTES } from "./imageValidation";
import type { ImageInput } from "./types";

const MAX_DIMENSION_PX = 1280;
const JPEG_QUALITY = 0.8;

function estimateBase64Bytes(base64: string): number {
  return Math.floor((base64.length * 3) / 4);
}

/** Resizes a browser File image to <= 1280px JPEG (0.8 quality) within the 1.5 MB limit. */
export async function resizeImageToJpeg(file: File): Promise<{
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
