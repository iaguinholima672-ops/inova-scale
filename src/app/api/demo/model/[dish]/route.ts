import { demoDishGlb, demoDishIds } from "@/lib/demo/dish-model";

export function generateStaticParams() {
  return demoDishIds.map((dish) => ({ dish }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ dish: string }> }) {
  const model = demoDishGlb((await params).dish);
  if (!model) return new Response(null, { status: 404 });
  return new Response(model, {
    headers: { "Content-Type": "model/gltf-binary", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}
