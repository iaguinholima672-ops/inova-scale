import { publicDatabase } from "@/lib/inova/supabase";
import { uuid } from "@/lib/inova/forms";

export async function GET(_request: Request, { params }: { params: Promise<{ store: string; file: string }> }) {
  const { store, file } = await params;
  const [name, extension, extra] = file.split(".");
  const db = publicDatabase();
  if (!db || !uuid.test(store) || !uuid.test(name) || !["jpeg", "png", "webp"].includes(extension) || extra !== undefined) {
    return new Response(null, { status: 404 });
  }
  const { data } = db.storage.from("inova-photos").getPublicUrl(`${store}/${file}`);
  return Response.redirect(data.publicUrl, 307);
}
