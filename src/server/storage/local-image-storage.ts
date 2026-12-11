import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_NAME, type ImageExt, type ImageStorage } from "./image-storage";

export const uploadDir = (): string =>
  path.resolve(process.env.UPLOAD_DIR ?? "storage/uploads");

export class LocalImageStorage implements ImageStorage {
  async save(bytes: Uint8Array, ext: ImageExt): Promise<string> {
    const name = `${randomUUID()}.${ext}`;
    await mkdir(uploadDir(), { recursive: true });
    await writeFile(path.join(uploadDir(), name), bytes);
    return `/uploads/${name}`;
  }

  async remove(url:string):Promise<void>{
    const name =path.basename(url)
    if(!UPLOAD_NAME.test(name))return;
    await unlink(path.join(uploadDir(),name)).catch(()=>undefined)
  }
}
