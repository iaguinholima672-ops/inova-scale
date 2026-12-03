import { createHash } from "node:crypto";
import { modelPhotoViews, MODEL_PHOTO_MAX_BYTES } from "./model-photos";

export async function readModelPhotos(form: FormData): Promise<string[] | null> {
  const photos: string[] = [];
  const seen = new Set<string>();
  for (const { field } of modelPhotoViews) {
    const values = form.getAll(field);
    const image = values[0];
    if (values.length !== 1 || !(image instanceof File) || image.type !== "image/jpeg" ||
        image.size < 32 || image.size > MODEL_PHOTO_MAX_BYTES) return null;
    const bytes = Buffer.from(await image.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff ||
        bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) return null;
    const hash = createHash("sha256").update(bytes).digest("hex");
    if (seen.has(hash)) return null;
    seen.add(hash);
    photos.push(`data:image/jpeg;base64,${bytes.toString("base64")}`);
  }
  return photos;
}
