import "server-only";

import { MODEL_MAX_BYTES } from "./model-limits";

export function meshyModelUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const url = URL.parse(value);
  return url?.origin === "https://assets.meshy.ai" && !url.username && !url.password ? url.href : null;
}

export function modelPath(store: string, product: string, job: string) {
  return `${store}/${product}/${job}.glb`;
}

export async function downloadGlb(url: string) {
  if (!meshyModelUrl(url)) return null;
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "error", cache: "no-store" });
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > MODEL_MAX_BYTES) {
    await response.body?.cancel();
    return null;
  }

  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MODEL_MAX_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  const glb = Buffer.concat(chunks, length);
  return validGlb(glb) ? glb : null;
}

export function validGlb(glb: Buffer) {
  if (glb.length < 28 || glb.length > MODEL_MAX_BYTES || glb.readUInt32LE(0) !== 0x46546c67 ||
      glb.readUInt32LE(4) !== 2 || glb.readUInt32LE(8) !== glb.length ||
      glb.readUInt32LE(16) !== 0x4e4f534a) return false;

  const jsonEnd = 20 + glb.readUInt32LE(12);
  if (jsonEnd + 8 > glb.length || jsonEnd % 4 !== 0 ||
      glb.readUInt32LE(jsonEnd + 4) !== 0x004e4942) return false;
  const binLength = glb.readUInt32LE(jsonEnd);
  if (binLength === 0 || binLength % 4 !== 0 || jsonEnd + 8 + binLength !== glb.length) return false;
  try {
    const model = JSON.parse(glb.toString("utf8", 20, jsonEnd));
    const buffer = Array.isArray(model.buffers) && model.buffers.length === 1 ? model.buffers[0] : null;
    return model.asset?.version === "2.0" && Array.isArray(model.meshes) && model.meshes.length > 0 &&
      buffer !== null && buffer?.uri === undefined && Number.isInteger(buffer?.byteLength) &&
      buffer.byteLength > 0 && binLength - buffer.byteLength >= 0 && binLength - buffer.byteLength <= 3 &&
      (model.images === undefined || (Array.isArray(model.images) && model.images.every((image: { uri?: unknown; bufferView?: unknown } | null) =>
        image && image.uri === undefined && Number.isInteger(image.bufferView),
      )));
  } catch {
    return false;
  }
}
