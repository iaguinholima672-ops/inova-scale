import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { DishModelPreview } from "@/components/menu/model-viewer";
import { meshyModelUrl } from "@/lib/inova/model-file";
import { ManualModelUpload } from "@/components/inova/manual-model-upload";
import { Console } from "@/components/inova/console";
import { requireSession } from "@/lib/inova/supabase";
import { formatBRL } from "@/lib/menu-types";
import { saveProduct, updateOrder } from "./actions";
import { publishModel, refreshModel, startModel } from "./jobs";
import { retryManualModel } from "./manual-models";

type Product = { id: string; name: string; category: string; description: string; price_cents: number; available: boolean; image_path: string | null; approved_job_id: string | null };
const statuses = { recebido: "Recebido", preparando: "Preparando", concluido: "Concluído", cancelado: "Cancelado" };
const jobStatuses = { enviando: "Enviando", em_andamento: "Em andamento", concluido: "Concluído", falhou: "Falhou", verificar: "Conferir na Meshy" };

function ProductForm({ store, product }: { store: string; product?: Product }) {
  return (
    <form action={saveProduct}>
      <input type="hidden" name="store" value={store} />
      {product && <input type="hidden" name="id" value={product.id} />}
      <label>Nome<input name="name" defaultValue={product?.name} maxLength={100} required /></label>
      <label>Categoria<input name="category" defaultValue={product?.category} maxLength={80} required /></label>
      <label>Preço em reais<input name="price" inputMode="decimal" defaultValue={product ? (product.price_cents / 100).toFixed(2) : ""} required /></label>
      <label>Descrição<textarea name="description" defaultValue={product?.description} maxLength={1200} /></label>
      <label>Foto (até 4 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <label><input name="available" type="checkbox" defaultChecked={product?.available ?? true} />Disponível</label>
      <button type="submit">{product ? "Salvar produto" : "Cadastrar produto"}</button>
    </form>
  );
}

async function StoreConsole({ searchParams }: { searchParams: Promise<{ loja?: string; aviso?: string }> }) {
  await connection();
  const db = await requireSession();
  const { loja, aviso } = await searchParams;
  const [{ data: admin, error: adminError }, { data: memberships, error: membershipError }] = await Promise.all([
    db.rpc("inova_is_admin"), db.from("inova_members").select("store_id"),
  ]);
  const stores = db.from("inova_stores").select("id,name,slug,active").order("name");
  const storeIds = (memberships ?? []).map(({ store_id }) => store_id);
  const { data, error } = admin ? await stores : storeIds.length ? await stores.in("id", storeIds) : { data: [], error: null };
  const availableStores = data ?? [];
  const store = availableStores.find(({ id }) => id === loja) ?? availableStores[0];
  if (!store || error || adminError || membershipError) return (
    <Console title="Gestão do estabelecimento" signedIn>
      <aside>{error || adminError || membershipError ? "Não foi possível consultar suas permissões." : "Sua conta ainda não está vinculada a um estabelecimento."}</aside>
    </Console>
  );

  const storageConfigured = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const modelConfigured = storageConfigured && Boolean(process.env.MESHY_API_KEY);
  const [products, orders, jobs] = await Promise.all([
    db.from("inova_products").select("id,name,category,description,price_cents,available,image_path,approved_job_id").eq("store_id", store.id).order("name"),
    db.from("inova_orders").select("id,customer,status,total_cents,items,created_at").eq("store_id", store.id).order("created_at", { ascending: false }).limit(30),
    db.from("inova_3d_jobs").select("id,product_id,status,model_url,source").eq("store_id", store.id).order("created_at", { ascending: false }).limit(50),
  ]);

  return (
    <Console title={store.name} signedIn>
      <nav aria-label="Seus estabelecimentos">
        {availableStores.map((entry) => <p key={entry.id}><Link href={`/gestao?loja=${entry.id}`} aria-current={entry.id === store.id ? "page" : undefined}>{entry.name}</Link></p>)}
      </nav>
      {store.active && <Link href={`/cardapio/${store.slug}`}>Abrir cardápio público</Link>}
      {aviso && <p role="status">{aviso}</p>}
      <section>
        <h2>Pedidos recentes</h2>
        {orders.error && <p role="alert">Não foi possível carregar os pedidos.</p>}
        {orders.data?.length === 0 && <p>Nenhum pedido recebido.</p>}
        {orders.data?.map((order) => (
          <article key={order.id}>
            <h3>{order.customer} · {formatBRL(order.total_cents / 100)}</h3>
            <p>Pedido {order.id.slice(0, 8)}</p>
            <ul>{(order.items as { name: string; quantity: number; price_cents: number }[]).map((item, index) =>
              <li key={index}>{item.quantity} × {item.name} · {formatBRL(item.price_cents / 100)}</li>,
            )}</ul>
            <form action={updateOrder}>
              <input type="hidden" name="store" value={store.id} />
              <input type="hidden" name="id" value={order.id} />
              <label>Status<select name="status" defaultValue={order.status}>
                {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select></label>
              <button type="submit">Atualizar pedido</button>
            </form>
          </article>
        ))}
      </section>
      <section>
        <h2>Catálogo</h2>
        <ProductForm store={store.id} />
        {products.error && <p role="alert">Não foi possível carregar o catálogo.</p>}
        {products.data?.map((product) => (
          <article key={product.id}>
            <details><summary>{product.name} · {formatBRL(product.price_cents / 100)}</summary>
              <ProductForm store={store.id} product={product} />
              {storageConfigured && <ManualModelUpload store={store.id} product={product.id} />}
              {product.image_path && modelConfigured && <form action={startModel}>
                <input type="hidden" name="store" value={store.id} />
                <input type="hidden" name="product" value={product.id} />
                <label>Acabamento do modelo<select name="quality" defaultValue="pbr">
                  <option value="pbr">Texturas com material e iluminação (PBR)</option>
                  <option value="standard">Textura padrão</option>
                </select></label>
                <button type="submit" disabled={!modelConfigured}>Gerar modelo 3D da foto</button>
              </form>}
            </details>
          </article>
        ))}
      </section>
      <section id="modelos-3d">
        <h2>Modelos 3D</h2>
        {!storageConfigured && <p role="status">Configure a credencial de servidor do Supabase para enviar e publicar arquivos GLB.</p>}
        {jobs.error && <p role="alert">Não foi possível carregar os modelos. Confira se as migrações de 3D foram aplicadas.</p>}
        {jobs.data?.length === 0 && <p>Abra um produto no catálogo para enviar seu modelo GLB.</p>}
        {jobs.data?.map((job) => {
          const product = products.data?.find(({ id }) => id === job.product_id);
          const published = product?.approved_job_id === job.id;
          const manual = job.source === "manual";
          const model = manual
            ? (job.status === "concluido" ? `/api/inova/model-preview/${job.id}` : null)
            : meshyModelUrl(job.model_url);
          const statusLabel = manual && job.status === "enviando"
            ? "Aguardando arquivo"
            : jobStatuses[job.status as keyof typeof jobStatuses];
          return (
          <article key={job.id}>
            <h3>{product?.name ?? "Produto"} · {statusLabel}</h3>
            <p>{manual ? "Arquivo enviado pela loja" : "Gerado na Meshy"}</p>
            {model && (
              <>
                <DishModelPreview source={model} name={product?.name ?? "Produto"} />
                <a href={model}>Baixar modelo GLB</a>
              </>
            )}
            {manual && job.status === "enviando" && <form action={retryManualModel}>
              <input type="hidden" name="store" value={store.id} />
              <input type="hidden" name="id" value={job.id} />
              <button type="submit">Validar arquivo enviado</button>
            </form>}
            {!manual && ["em_andamento", "concluido"].includes(job.status) && <form action={refreshModel}>
              <input type="hidden" name="store" value={store.id} />
              <input type="hidden" name="id" value={job.id} />
              <button type="submit">Atualizar status</button>
            </form>}
            {job.status === "concluido" && (
              <form action={publishModel}>
                <input type="hidden" name="store" value={store.id} />
                <input type="hidden" name="id" value={job.id} />
                <input type="hidden" name="operation" value={published ? "unpublish" : "publish"} />
                <button type="submit">{published ? "Retirar modelo do cardápio" : "Aprovar e publicar modelo"}</button>
              </form>
            )}
          </article>
          );
        })}
      </section>
    </Console>
  );
}

export default function Page(props: { searchParams: Promise<{ loja?: string; aviso?: string }> }) {
  return <Suspense fallback={<Console title="Carregando gestão…" />}><StoreConsole {...props} /></Suspense>;
}
