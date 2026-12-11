export type ImageExt = "png" | "jpg" | "webp";

export const MIME_BY_EXT: Record<ImageExt, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

export const UPLOAD_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;

export interface ImageStorage {
  save(bytes: Uint8Array, ext: ImageExt): Promise<string>;
  remove(url: string): Promise<void>;
}
