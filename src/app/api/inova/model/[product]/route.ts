import { uuid } from "@/lib/inova/forms";
import { modelPath } from "@/lib/inova/model-file";
import { MODEL_BUCKET } from "@/lib/inova/model-limits";
import { serviceDatabase } from "@/lib/inova/service";
import { publicDatabase } from "@/lib/inova/supabase";

export async function GET(_request: Request, { params }: { params: Promise<{ product: string }> }) {
  const { product } = await params;
  const db = publicDatabase();
  const service = serviceDatabase();
  if (!db || !service || !uuid.test(product)) return new Response(null, { status: 404 });

  const { data, error } = await db.from("inova_products").select("store_id,approved_job_id")
    .eq("id", product).eq("available", true).maybeSingle();
  if (error) return new Response(null, { status: 503 });
  if (!data?.approved_job_id) return new Response(null, { status: 404 });

  const link = await service.storage.from(MODEL_BUCKET)
    .createSignedUrl(modelPath(data.store_id, product, data.approved_job_id), 90);
  if (link.error || !link.data?.signedUrl) return new Response(null, { status: 503 });
  return new Response(null, {
    status: 307,
    headers: { Location: link.data.signedUrl, "Cache-Control": "private, no-store" },
  });
}
