export type Store = {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  location: string;
  hours: string;
  active: boolean;
};

export const storeColumns = "id,name,slug,subtitle,location,hours,active";

export type SearchParams = Record<string, string | string[] | undefined>;
export type StoreStatus = "ativas" | "inativas";

export function single(value: SearchParams[string]) {
  return typeof value === "string" ? value : undefined;
}

export function readFilters(params: SearchParams) {
  const term = (single(params.busca) ?? "").trim().slice(0, 100);
  const rawStatus = single(params.status);
  const status: StoreStatus | undefined = rawStatus === "ativas" || rawStatus === "inativas" ? rawStatus : undefined;
  const page = single(params.pagina);
  return {
    term,
    status,
    page: page && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

export function storesHref(term: string, status: StoreStatus | undefined, page = 1) {
  const query = new URLSearchParams();
  if (term) query.set("busca", term);
  if (status) query.set("status", status);
  if (page > 1) query.set("pagina", String(page));
  return query.size ? `/inova?${query}` : "/inova";
}

export function storeNamePattern(term: string) {
  // PostgREST also treats asterisks as an alias for SQL's percent wildcard.
  const literal = term.replaceAll("*", "").trim().replace(/[\\%_]/g, "\\$&");
  return literal ? `%${literal}%` : null;
}

export const notices = {
  invalid: { text: "Preencha o nome e um endereço válido para o cardápio.", error: true },
  duplicate: { text: "Esse endereço já existe. Escolha outro.", error: true },
  save_error: { text: "Não foi possível salvar o estabelecimento. Tente novamente.", error: true },
  created: { text: "Estabelecimento criado. Você já pode vincular um responsável.", error: false },
  saved: { text: "Alterações salvas.", error: false },
  invalid_email: { text: "Informe um e-mail válido.", error: true },
  owner_error: { text: "Não foi possível conceder acesso. Confira se a conta já existe e se o e-mail foi verificado.", error: true },
  owner_assigned: { text: "Acesso à gestão concedido.", error: false },
} as const;

export type NoticeCode = keyof typeof notices;
