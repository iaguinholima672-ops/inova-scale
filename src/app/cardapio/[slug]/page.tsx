import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Console } from "@/components/inova/console";
import MenuBagAdapter from "@/components/menu/menu-bag-adapter";
import { publicDatabase } from "@/lib/inova/supabase";

async function Catalog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection();
  const db = publicDatabase();
  if (!db) return <Console title="Cardápio indisponível"><p>A conexão com o catálogo ainda precisa ser configurada.</p></Console>;
  const { data: store, error } = await db.from("inova_stores").select("id,name,subtitle,location,hours")
    .eq("slug", slug).eq("active", true).maybeSingle();
  if (error) return <Console title="Cardápio indisponível"><p>Tente novamente em instantes.</p></Console>;
  if (!store) notFound();

  const products = await db.from("inova_products").select("id,name,description,category,price_cents,image_path,approved_job_id")
    .eq("store_id", store.id).eq("available", true).order("name");
  if (products.error || !products.data) {
    return <Console title={store.name}><p>Não foi possível carregar os produtos. Tente novamente em instantes.</p></Console>;
  }
  if (!products.data.length) return <Console title={store.name}><p>Nenhum produto disponível no momento.</p></Console>;

  return <MenuBagAdapter
    key={store.id}
    restaurant={{ name: store.name, subtitle: store.subtitle, location: store.location, hours: store.hours }}
    storeSlug={slug}
    dishes={products.data.map((product) => ({
      id: product.id, name: product.name, modelUrl: product.approved_job_id ? `/api/inova/model/${product.id}` : undefined, description: product.description, category: product.category,
      price: product.price_cents / 100, image: product.image_path ? `/api/inova/photo/${product.image_path}` : "",
    }))}
  />;
}

export default function Page(props: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<Console title="Carregando cardápio…" />}><Catalog {...props} /></Suspense>;
}
