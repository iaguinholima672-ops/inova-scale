"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { beginManualModel, finishManualModel } from "@/app/gestao/manual-models";
import { GLB_CONTENT_TYPE, MODEL_MAX_BYTES } from "@/lib/inova/model-limits";

export function ManualModelUpload({ store, product }: { store: string; product: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("model");
    if (!(file instanceof File) || !/\.glb$/i.test(file.name) || file.size < 28 || file.size > MODEL_MAX_BYTES) {
      setFeedback({ error: "Selecione um arquivo .glb válido de até 32 MB." });
      return;
    }

    setFeedback({});
    startTransition(async () => {
      try {
        const started = await beginManualModel(store, product, file.size);
        if (!started.upload) {
          setFeedback({ error: started.error });
          return;
        }

        const { url, job } = started.upload;
        const uploaded = await fetch(url, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": GLB_CONTENT_TYPE },
          credentials: "omit",
          redirect: "error",
          signal: AbortSignal.timeout(180000),
        }).catch(() => null);

        const finished = await finishManualModel(store, job);
        router.refresh();
        if (finished.complete) {
          form.reset();
          setFeedback({ success: "GLB validado. Confira a prévia na seção Modelos 3D antes de publicar." });
          return;
        }
        setFeedback({ error: uploaded?.ok
          ? finished.error ?? "Não foi possível validar o GLB."
          : "O Storage não confirmou o envio. Confira a conexão e o espaço disponível ou tente validar o envio na lista." });
      } catch {
        setFeedback({ error: "A conexão falhou. Confira a lista de modelos antes de enviar novamente." });
        router.refresh();
      }
    });
  }

  return (
    <div>
      <form onSubmit={submit}>
        <label>Enviar GLB (até 32 MB)<input type="file" name="model" accept=".glb,model/gltf-binary" required disabled={pending} /></label>
        <button type="submit" disabled={pending}>{pending ? "Enviando e validando…" : "Enviar modelo"}</button>
      </form>
      {feedback.error && <p role="alert">{feedback.error}</p>}
      {feedback.success && <p role="status">{feedback.success} <a href="#modelos-3d">Ver modelos 3D</a></p>}
    </div>
  );
}
