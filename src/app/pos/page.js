export const runtime = "nodejs";
export const revalidate = 0;

import { initOdx } from "@/lib/odx";
import { search_read } from "@terrakernel/odxproxy-client-js";
import PosClient from "@/components/pos/PosClient";

async function fetchProducts() {
  initOdx();

  const res = await search_read(
    "product.product",
    [[["sale_ok", "=", true], ["active", "=", true]]],
    {
      limit: 200,
      order: "name asc",
      context: { tz: "Asia/Jakarta" },
      fields: [
        "name",
        "id",
        "default_code",
        "barcode",
        "uom_name",
        "qty_available",
        "free_qty",
        "virtual_available",
        "lst_price",
        "image_128",
        "type",
        "bom_count",
        "bom_ids",
        "seller_ids",
      ],
    }
  );

  if (res?.error) throw new Error(res.error?.message || "ODX error");
  return res?.result ?? [];
}

export default async function POSPage() {
  const products = await fetchProducts();
  return <PosClient products={products} />;
}
