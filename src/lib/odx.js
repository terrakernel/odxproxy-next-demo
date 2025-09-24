import "server-only";
import { init } from "@terrakernel/odxproxy-client-js";

let initialized = false;

export function initOdx() {
  if (initialized) return;

  init({
    instance: {
      url: process.env.ODOO_URL ?? "",
      db: process.env.ODOO_DB ?? "",
      user_id: Number(process.env.ODOO_UID ?? 0),
      api_key: process.env.ODOO_API_KEY ?? "",
    },
    odx_api_key: process.env.ODX_API_KEY ?? "",
    gateway_url: process.env.ODX_GATEWAY_URL || undefined,
  });

  initialized = true;
}
