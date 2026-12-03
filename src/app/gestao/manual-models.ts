"use server";

import { revalidatePath } from "next/cache";
import { field, result, uuid } from "@/lib/inova/forms";
import { modelPath, validGlb } from "@/lib/inova/model-file";
import { MODEL_BUCKET, MODEL_MAX_BYTES } from "@/lib/inova/model-limits";
import { requireStore } from "@/lib/inova/permissions";
import { serviceDatabase } from "@/lib/inova/service";

export async function beginManualModel(store: string, product: string, size: number) {
  if (!uuid.test(store) || !uuid.test(product) || !Number.isInteger(size) || size < 28 || size > MODEL_MAX_BYTES) {
    return { error: "Escolha um arquivo GLB de até 32 MB." };
  }

  const db = await requireStore(store);
  const service = serviceDatabase();
  if (!service) return { error: "Configure a credencial de servidor do Supabase para receber arquivos GLB." };

  const selected = await db.from("inova_products").select("id").eq("store_id", store).eq("id", product).maybeSingle();
  if (selected.error || !selected.data) return { error: "Produto indisponível neste estabelecimento." };

  const reserved = await service.rpc("inova_reserve_manual_model", { target: store, product });
  if (reserved.error?.code === "P0001") return { error: "Esta loja atingiu o limite de cinco envios de modelos em 24 horas." };
  if (reserved.error || typeof reserved.data !== "string") {
    return { error: "Não foi possível preparar o envio. Verifique se a migração de modelos manuais foi aplicada." };
  }

  const job = reserved.data;
  const signed = await service.storage.from(MODEL_BUCKET).createSignedUploadUrl(modelPath(store, product, job), { upsert: false });
  if (signed.error || !signed.data) {
    await service.from("inova_3d_jobs").update({ status: "falhou" }).eq("id", job).eq("store_id", store).eq("source", "manual");
    return { error: "Não foi possível iniciar o envio ao Supabase Storage." };
  }
  return { upload: { job, url: signed.data.signedUrl } };
}

export async function finishManualModel(store: string, jobId: string) {
  if (!uuid.test(store) || !uuid.test(jobId)) return { error: "Envio inválido." };
  const db = await requireStore(store);
  const service = serviceDatabase();
  if (!service) return { error: "O armazenamento de modelos precisa ser configurado." };

  const { data: job, error } = await db.from("inova_3d_jobs").select("product_id,status")
    .eq("id", jobId).eq("store_id", store).eq("source", "manual").maybeSingle();
  if (error || !job) return { error: "Envio indisponível neste estabelecimento." };
  if (job.status === "concluido") return { complete: true };
  if (job.status !== "enviando") return { error: "Este envio foi encerrado. Selecione um novo arquivo." };

  const bucket = service.storage.from(MODEL_BUCKET);
  const object = modelPath(store, job.product_id, jobId);
  const downloaded = await bucket.download(object, {}, { signal: AbortSignal.timeout(20000) });
  if (downloaded.error || !downloaded.data) return { error: "Arquivo ainda indisponível. Envie o GLB ou tente validar novamente." };

  const valid = downloaded.data.size <= MODEL_MAX_BYTES && validGlb(Buffer.from(await downloaded.data.arrayBuffer()));
  const change = await service.from("inova_3d_jobs").update({ status: valid ? "concluido" : "falhou" })
    .eq("store_id", store).eq("id", jobId).eq("source", "manual").eq("status", "enviando")
    .select("id").maybeSingle();

  if (change.error) return { error: "Não foi possível salvar a validação. Tente novamente." };
  if (!change.data) {
    const current = await db.from("inova_3d_jobs").select("status")
      .eq("store_id", store).eq("id", jobId).eq("source", "manual").maybeSingle();
    if (current.data?.status === "concluido") return { complete: true };
    return { error: "Este envio já foi encerrado." };
  }
  revalidatePath("/gestao");
  if (!valid) {
    await bucket.remove([object]);
    return { error: "GLB inválido. Exporte em glTF 2.0 binário com geometria e texturas incorporadas." };
  }
  return { complete: true };
}

export async function retryManualModel(form: FormData) {
  const store = field(form, "store");
  const check = await finishManualModel(store, field(form, "id"));
  const path = uuid.test(store) ? `/gestao?loja=${store}` : "/gestao";
  result(path, check.complete ? "Modelo validado. Confira a prévia e publique quando estiver pronto." : check.error ?? "Falha ao validar o modelo.");
}
