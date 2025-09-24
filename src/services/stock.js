import { odxInit, odxSearch, odxSearchRead, odxCreate, odxWrite, odxCall, firstId } from "./odx";

/** Resolve an internal stock.location id (uses DEFAULT_LOCATION_ID if set) */
async function resolveInternalLocationId(prefId) {
  const given = Number(prefId || process.env.DEFAULT_LOCATION_ID || 0);
  if (given) return given;

  const loc = await odxSearchRead("stock.location", [[["usage", "=", "internal"]]], {
    limit: 1,
    fields: ["name"],
  });
  if (loc?.error) throw new Error(loc.error.message);
  const rec = loc.result?.[0];
  if (!rec) throw new Error("No internal stock.location found");
  return rec.id;
}

/** Adjust on-hand (inventory) for a product at a location, then apply */
export async function opnameAdjust({ productId, newQty, locationId }) {
  try {
    odxInit();

    const useLocId = await resolveInternalLocationId(locationId);

    // find/ensure stock.quant
    const found = await odxSearch(
      "stock.quant",
      [[["product_id", "=", Number(productId)], ["location_id", "=", useLocId]]],
      { limit: 1 }
    );
    if (found?.error) return { ok: false, error: found.error.message };
    let quantId = Array.isArray(found?.result) ? found.result[0] : null;

    if (!quantId) {
      const crt = await odxCreate("stock.quant", [{
        product_id: Number(productId),
        location_id: useLocId,
        inventory_quantity: Number(newQty),
      }]);
      if (crt?.error) return { ok: false, error: crt.error.message };
      quantId = firstId(crt);
      if (!quantId) return { ok: false, error: "Failed to create stock.quant" };
    } else {
      const wr = await odxWrite("stock.quant", quantId, { inventory_quantity: Number(newQty) });
      if (wr?.error) return { ok: false, error: wr.error.message };
    }

    const apply = await odxCall("stock.quant", quantId, "action_apply_inventory");
    if (apply?.error) return { ok: false, error: apply.error.message };

    return { ok: true, location_id: useLocId, quant_id: quantId, new_qty: Number(newQty) };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  }
}
