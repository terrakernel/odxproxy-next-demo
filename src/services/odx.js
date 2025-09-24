import { initOdx } from "@/lib/odx";
import {
  search as _search,
  search_read as _searchRead,
  create as _create,
  write as _write,
  call_method as _call,
} from "@terrakernel/odxproxy-client-js";

/** Initialize ODX (idempotent). Call at the start of each service entry. */
export function odxInit() {
  initOdx();
}

/** Build an array of numeric IDs from a single id or array of ids. */
const idsArray = (ids) => (Array.isArray(ids) ? ids.map(Number) : [Number(ids)]);

/** Run an Odoo search (domain is passed through as-is). */
export async function odxSearch(model, domain, kwargs = {}) {
  return _search(model, domain, kwargs);
}

/** Run a search_read for convenience (domain is passed through as-is). */
export async function odxSearchRead(model, domain, kwargs = {}) {
  return _searchRead(model, domain, kwargs);
}

/** Create one or many records (returns ids in .result). */
export async function odxCreate(model, values, kwargs = {}) {
  const vals = Array.isArray(values) ? values : [values];
  return _create(model, vals, kwargs);
}

/** Write helper: accepts ids + values and adapts to [[ids], {values}]. */
export async function odxWrite(model, ids, values, kwargs = {}) {
  return _write(model, [idsArray(ids), values], kwargs);
}

/** Call helper: accepts ids + method and adapts to [[ids]], kwargs, method. */
export async function odxCall(model, ids, method, kwargs = {}) {
  return _call(model, [idsArray(ids)], kwargs, method);
}

/** Extract the first created ID from a create result. */
export function firstId(res) {
  if (!res || res.error) return null;
  const r = res.result;
  if (Array.isArray(r)) return r[0] ?? null;
  if (typeof r === "number") return r;
  return null;
}
