"use server";

import { field, result, uuid } from "@/lib/inova/forms";
import { requireStore } from "@/lib/inova/permissions";
import { downloadGlb, meshyModelUrl, modelPath } from "@/lib/inova/model-file";
import { GLB_CONTENT_TYPE, MODEL_BUCKET } from "@/lib/inova/model-limits";
import { serviceDatabase } from "@/lib/inova/service";

const endpoint = "https://api.meshy.ai/openapi/v1/image-to-3d";

export async function startModel(form: FormData) {
  const store = field(form, "store");
  const db = await requireStore(store);
  const path = `/gestao?loja=${store}`;
  const service = serviceDatabase();
  const token = process.env.MESHY_API_KEY;
  if (!service || !token) result(path, "Configure o acesso ao Supabase e à Meshy para gerar 3D.");

  const product = field(form, "product");
  if (!uuid.test(product)) result(path, "Produto inválido.");
  const { data } = await db.from("inova_products").select("image_path")
    .eq("store_id", store).eq("id", product).maybeSingle();
  if (!data?.image_path?.startsWith(`${store}/`)) result(path, "Envie uma foto do produto primeiro.");

  const reservation = await service.rpc("inova_reserve_3d_job", { target: store, product });
  if (reservation.error || typeof reservation.data !== "string") result(path, "Não foi possível iniciar. Confira o limite diário e trabalhos ativos neste produto.");

  let status = "verificar";
  let providerId: string | undefined;
  try {
    const photo = db.storage.from("inova-photos").getPublicUrl(data.image_path).data.publicUrl;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ image_url: photo, enable_pbr: form.get("quality") !== "standard" }),
      signal: AbortSignal.timeout(15000),
      redirect: "error",
    });
    if (response.ok) {
      const output = await response.json();
      if (typeof output.result === "string" && uuid.test(output.result)) {
        providerId = output.result;
        status = "em_andamento";
      }
    } else if ([400, 401, 402, 403, 422, 429].includes(response.status)) {
      status = "falhou";
    }
  } catch {
    // A resposta pode ter se perdido após o provedor iniciar um trabalho cobrado.
  }

  const updated = await service.from("inova_3d_jobs").update({ status, provider_id: providerId })
    .eq("id", reservation.data).eq("store_id", store).select("id").single();
  if (updated.error) result(path, "Confira o processamento na Meshy antes de reenviar.");
  result(path, status === "em_andamento" ? "Geração iniciada. Use Atualizar status para acompanhar."
    : status === "falhou" ? "A Meshy rejeitou a solicitação. Confira a chave, os créditos e a foto."
    : "O envio ficou sem confirmação. Confira a tarefa no painel da Meshy.");
}

export async function refreshModel(form: FormData) {
  const store = field(form, "store");
  const db = await requireStore(store);
  const path = `/gestao?loja=${store}`;
  const service = serviceDatabase();
  const token = process.env.MESHY_API_KEY;
  if (!service || !token) result(path, "Configure o acesso ao Supabase e à Meshy.");

  const id = field(form, "id");
  const { data: job } = await db.from("inova_3d_jobs").select("provider_id,status")
    .eq("id", id).eq("store_id", store).eq("source", "meshy").maybeSingle();
  if (!job?.provider_id || !uuid.test(job.provider_id) || !["em_andamento", "concluido"].includes(job.status)) {
    result(path, "Processamento indisponível.");
  }

  const response = await fetch(`${endpoint}/${job.provider_id}`, {
    headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
    signal: AbortSignal.timeout(10000), redirect: "error",
  }).catch(() => null);
  if (!response?.ok) result(path, "Não foi possível atualizar o processamento.");
  const output = await response.json().catch(() => null);
  if (!output) result(path, "Resposta inválida da Meshy.");
  const model = meshyModelUrl(output.model_urls?.glb);
  const status = output.status === "SUCCEEDED" && model ? "concluido"
    : ["FAILED", "CANCELED"].includes(output.status) ? "falhou" : "em_andamento";
  const { error } = await service.from("inova_3d_jobs").update({ status, model_url: model })
    .eq("id", id).eq("store_id", store).eq("status", job.status);
  result(path, error ? "Não foi possível salvar o status." : "Status consultado.");
}

export async function publishModel(form: FormData) {
  const store = field(form, "store");
  const db = await requireStore(store);
  const path = `/gestao?loja=${store}`;
  const service = serviceDatabase();
  if (!service) result(path, "Configure a credencial de servidor do Supabase para publicar modelos.");

  const id = field(form, "id");
  const publish = form.get("operation") === "publish";
  if (!uuid.test(id) || !["publish", "unpublish"].includes(field(form, "operation"))) result(path, "Operação inválida.");

  const { data: job } = await db.from("inova_3d_jobs").select("product_id,status,model_url,source")
    .eq("id", id).eq("store_id", store).maybeSingle();
  if (job?.status !== "concluido") result(path, "O modelo precisa estar concluído.");

  const bucket = service.storage.from(MODEL_BUCKET);
  const object = modelPath(store, job.product_id, id);
  if (publish && job.source === "manual") {
    const { data: exists, error } = await bucket.exists(object);
    if (error || !exists) result(path, "O arquivo GLB não está mais disponível. Envie o modelo novamente.");
  } else if (publish) {
    const source = meshyModelUrl(job.model_url);
    if (!source) result(path, "Atualize o status para obter o arquivo GLB.");
    const file = await downloadGlb(source).catch(() => null);
    if (!file) result(path, "Não foi possível importar o GLB. Atualize o status e confira se o arquivo tem até 32 MB.");
    const { error } = await bucket.upload(object, file, { contentType: GLB_CONTENT_TYPE, upsert: true });
    if (error) result(path, "Não foi possível guardar o GLB no Supabase.");
  }

  const { data, error } = await service.rpc("inova_publish_model", { target: store, job: id, publish });
  if (error || data !== true) result(path, "Não foi possível alterar a publicação do modelo.");
  result(path, publish ? "Modelo disponível no cardápio deste produto." : "Modelo removido do cardápio.");
}
