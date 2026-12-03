"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { modelPhotoViews, MODEL_PHOTO_MAX_BYTES } from "@/lib/inova/model-photos";
import styles from "./model-photo-form.module.css";

async function optimizePhoto(file: File) {
  // Only the resized image bytes are sent; re-encoding strips embedded EXIF metadata.
  if (file.size > 20_000_000 || !file.size) throw Error("Escolha uma foto de até 20 MB.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => { throw Error("Não consegui abrir a foto. Exporte como JPG, PNG ou WebP."); });
    if (Math.min(image.naturalWidth, image.naturalHeight) < 320) throw Error("Escolha uma foto mais nítida, com pelo menos 320 pixels de cada lado.");
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.round(ratio * image.naturalWidth);
    canvas.height = Math.round(ratio * image.naturalHeight);
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw Error("Não consegui preparar a foto neste navegador.");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [.91, .83, .72, .60]) {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= MODEL_PHOTO_MAX_BYTES) return blob;
    }
    throw Error("A foto continua grande. Reduza o tamanho e tente de novo.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ModelPhotoForm({ store, product, generate }: {
  store: string; product: string; generate: (data: FormData) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [phase, setPhase] = useState("Preparando fotos…");
  const [pending, startTransition] = useTransition();
  const locked = useRef(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    const input = new FormData(event.currentTarget);
    locked.current = true;
    setError("");
    setPhase("Preparando fotos…");
    startTransition(async () => {
      const form = new FormData();
      form.set("store", store);
      form.set("product", product);
      form.set("confirmed", input.get("confirmed") === "on" ? "yes" : "no");
      try {
        for (const view of modelPhotoViews) {
          const source = input.get(view.field);
          if (!(source instanceof File) || !source.size) throw Error(`Adicione a foto: ${view.title}.`);
          try {
            form.set(view.field, await optimizePhoto(source), `${view.field}.jpg`);
          } catch (error) {
            throw Error(`${view.title}: ${error instanceof Error ? error.message : "Não foi possível preparar a foto."}`);
          }
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : "Confira as três fotos e tente novamente.");
        locked.current = false;
        return;
      }
      setPhase("Enviando para a Meshy…");
      try {
        await generate(form);
      } catch {
        setError("O envio ficou sem confirmação. Confira Modelos 3D antes de tentar novamente.");
      } finally {
        locked.current = false;
      }
    });
  }

  return (
    <form onSubmit={submit} className={styles.upload} aria-busy={pending}>
      <fieldset className={styles.files}>
        <legend>Fotos para o modelo 3D</legend>
        <p>Fotografe o mesmo prato em três ângulos, na mesma luz. Evite mãos, pessoas e objetos ao fundo.</p>
        <div className={styles.angles}>{modelPhotoViews.map(view => (
          <label key={view.field}>
            {view.title}
            <small>{view.hint}</small>
            <input name={view.field} type="file" accept="image/jpeg,image/png,image/webp" required />
          </label>
        ))}</div>
      </fieldset>
      <label><input name="confirmed" type="checkbox" required /> Autorizo enviar estas fotos à Meshy. A geração usa créditos.</label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={pending}>{pending ? phase : "Gerar modelo com 3 fotos"}</button>
    </form>
  );
}
