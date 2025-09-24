import { odxInit, odxCreate, odxWrite, odxCall, firstId } from "./odx";

/**
 * Follow the docs' exact sequence:
 * 1) create mrp.production (product_id, bom_id, product_qty)
 * 2) action_confirm
 * 3) action_start
 * 4) write { qty_producing }
 * 5) action_confirm (finish)
 */

/** Create and finish a Manufacturing Order for a product using a given BoM */
export async function manufactureQuick({ productId, qty, bomId, dateFinished }) {
  try {
    odxInit();

    const QTY = Number(qty || 1);
    const useBomId = Number(bomId || 0);
    if (!useBomId) return { ok: false, error: "bomId is required (use product.bom_ids)" };

    const payload = { product_id: Number(productId), bom_id: useBomId, product_qty: QTY };
    if (dateFinished) payload.date_finished = dateFinished;

    // 1) create mrp.production
    const moCrt = await odxCreate("mrp.production", [payload]);
    if (moCrt?.error) return { ok: false, error: moCrt.error.message };
    const moId = firstId(moCrt);
    if (!moId) return { ok: false, error: "Failed to create MO" };

    // 2) action_confirm
    const confirm1 = await odxCall("mrp.production", moId, "action_confirm");
    if (confirm1?.error) return { ok: false, error: confirm1.error.message };

    // 3) action_start
    const start = await odxCall("mrp.production", moId, "action_start");
    if (start?.error) return { ok: false, error: start.error.message };

    // 4) write { qty_producing }
    const wr = await odxWrite("mrp.production", moId, { qty_producing: QTY });
    if (wr?.error) return { ok: false, error: wr.error.message };

    // 5) action_confirm (finish)
    const confirm2 = await odxCall("mrp.production", moId, "action_confirm");
    if (confirm2?.error) return { ok: false, error: confirm2.error.message };

    return { ok: true, mo_id: moId, bom_id: useBomId, qty: QTY };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  }
}
