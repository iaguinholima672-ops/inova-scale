import "server-only";

const maxModelSize = 32 * 1024 * 1024;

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
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > maxModelSize) {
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
      if (length > maxModelSize) {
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

function validGlb(glb: Buffer) {
  if (glb.length < 20 || glb.toString("ascii", 0, 4) !== "glTF" ||
      glb.readUInt32LE(4) !== 2 || glb.readUInt32LE(8) !== glb.length ||
      glb.toString("ascii", 16, 20) !== "JSON") return false;

  const jsonEnd = 20 + glb.readUInt32LE(12);
  if (jsonEnd > glb.length) return false;
  try {
    const model = JSON.parse(glb.toString("utf8", 20, jsonEnd));
    return model.asset?.version === "2.0" && Array.isArray(model.meshes) && model.meshes.length > 0 &&
      [model.buffers, model.images].every((items) =>
        items === undefined || (Array.isArray(items) && items.every((item) => item && item.uri === undefined)),
      );
  } catch {
    return false;
  }
}
