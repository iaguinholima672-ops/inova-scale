import { redirect } from "next/navigation";

export function field(form: FormData, name: string, max = 100) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function result(path: string, message: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}aviso=${encodeURIComponent(message)}`);
}

export const uuid = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;
