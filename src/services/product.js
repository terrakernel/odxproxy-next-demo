import { odxInit, odxSearchRead } from "@/services/odx";

/** Fetch active product templates for the listing page */
export async function fetchProducts({ limit = 100, tz = "Asia/Jakarta" } = {}) {
  odxInit();

  const res = await odxSearchRead(
    "product.template",
    [[["active", "=", true]]],
    {
      limit,
      context: { tz },
      fields: [
        "name",
        "list_price",
        "uom_id",
        "categ_id",
        "type",
        "qty_available",
        "image_128",
        "product_variant_count",
        "default_code",
        "barcode",
      ],
    }
  );
  console.log(res);
  if (res?.error) throw new Error(res.error?.message || "ODX error");
  return res?.result ?? [];
}

/** Fetch a single product template by id with detailed fields */
export async function fetchProductById(id, { tz = "Asia/Jakarta" } = {}) {
  odxInit();

  const res = await odxSearchRead(
    "product.template",
    [[["id", "=", Number(id)]]],
    {
      limit: 1,
      context: { tz },
      fields: [
        "name",
        "type",
        "uom_id",
        "uom_po_id",
        "categ_id",
        "default_code",
        "barcode",
        "list_price",
        "standard_price",
        "sale_ok",
        "purchase_ok",
        "qty_available",
        "virtual_available",
        "incoming_qty",
        "outgoing_qty",
        "image_1920",
        "description",
        "description_sale",
        "active",
        "weight",
        "volume",
        "product_variant_count",
      ],
    }
  );

  if (res?.error) throw new Error(res.error?.message || "ODX error");
  return (res?.result ?? [])[0] || null;
}
