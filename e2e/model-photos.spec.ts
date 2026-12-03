import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { readModelPhotos } from "../src/lib/inova/meshy-photos";
import { MODEL_PHOTO_MAX_BYTES, modelPhotoViews } from "../src/lib/inova/model-photos";

const samples = ["pizza-burrata", "tiramisu", "filetto"].map(key =>
  readFileSync(join(process.cwd(), "public", "menu", `${key}.jpg`)),
);
const asPhoto = (n: number) => new File([new Uint8Array(samples[n])], "foto.jpg", { type: "image/jpeg" });
function validForm() {
  const data = new FormData();
  modelPhotoViews.forEach(({ field }, i) => data.set(field, asPhoto(i)));
  return data;
}

test("as três imagens são lidas em ordem com a vista frontal primeiro", async () => {
  const images = await readModelPhotos(validForm());
  expect(images).toEqual(samples.map(bytes => `data:image/jpeg;base64,${bytes.toString("base64")}`));
});

test("fotos ausentes, repetidas, inválidas ou grandes demais não passam", async () => {
  const field = modelPhotoViews[2].field;
  const missing = validForm(); missing.delete(field);
  const repeated = validForm(); repeated.set(field, asPhoto(0));
  const wrong = validForm(); wrong.set(field, new File([new Uint8Array(70)], "falsa.jpg", { type: "image/jpeg" }));
  const big = validForm(); big.set(field, new File([new Uint8Array(MODEL_PHOTO_MAX_BYTES + 1)], "grande.jpg", { type: "image/jpeg" }));
  const duplicateField = validForm(); duplicateField.append(field, asPhoto(1));
  for (const invalid of [missing, repeated, wrong, big, duplicateField]) {
    expect(await readModelPhotos(invalid)).toBeNull();
  }
});
