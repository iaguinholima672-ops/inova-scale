import { uuid } from "@/lib/inova/forms";
import { modelPath } from "@/lib/inova/model-file";
import { MODEL_BUCKET } from "@/lib/inova/model-limits";
import { serviceDatabase } from "@/lib/inova/service";
import { sessionDatabase } from "@/lib/inova/supabase";

export async function GET(_request: Request, { params }: { params: Promise<{ job: string }> }) {
  const { job } = await params;
  const db = await sessionDatabase();
  const service = serviceDatabase();
  if (!uuid.test(job) || !db || !service) return new Response(null, { status: 404 });

  const { data } = await db.from("inova_3d_jobs").select("store_id,product_id")
    .eq("id", job).eq("source", "manual").eq("status", "concluido").maybeSingle();
  if (!data) return new Response(null, { status: 404 });

  const link = await service.storage.from(MODEL_BUCKET).createSignedUrl(modelPath(data.store_id, data.product_id, job), 90);
  if (link.error || !link.data?.signedUrl) return new Response(null, { status: 503 });
  return new Response(null, {
    status: 307,
    headers: { Location: link.data.signedUrl, "Cache-Control": "private, no-store" },
  });
}
