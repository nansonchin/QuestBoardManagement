import { MAX_IMAGE_BYTES } from "@/domain/quest/image-rules";
import { MIME_BY_EXT, type ImageExt } from "./image-storage";

export { MAX_IMAGE_BYTES };

export interface DetectedImage {
  ext: ImageExt;
  mime: string;
}

export function sniffImage(bytes: Uint8Array): DetectedImage | null {
  const startsWith = (signature: number[], offset = 0) => signature.every((byte, i) => bytes[offset + i] === byte);

  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ext: "png", mime: MIME_BY_EXT.png };
  if (startsWith([0xff, 0xd8, 0xff])) return { ext: "jpg", mime: MIME_BY_EXT.jpg };
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return { ext: "webp", mime: MIME_BY_EXT.webp };
  return null;
}
