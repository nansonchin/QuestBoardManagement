import { ImageExt, MIME_BY_EXT, UPLOAD_NAME } from "@/server/storage/image-storage";
import { uploadDir } from "@/server/storage/local-image-storage";
import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;

  if (!UPLOAD_NAME.test(file))
    return new Response("Not found", { status: 404 });

  try {
    const bytes = await readFile(path.join(uploadDir(), file));
    const ext = file.split(".").pop() as ImageExt;
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": MIME_BY_EXT[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
