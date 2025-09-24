import { odxInit, odxSearchRead, odxCreate, odxWrite, odxCall, firstId } from "./odx";
import { createRFQForConsuFromCart } from "./purchase";

/** Resolve a pos.config id */
async function getConfigId() {
  let configId = Number(process.env.POS_CONFIG_ID || 0);
  if (configId) return configId;

  const cfg = await odxSearchRead("pos.config", [[["active", "=", true]]], {
    limit: 1,
    fields: ["name"],
  });
  if (cfg?.error) throw new Error(cfg.error.message);
  const rec = cfg.result?.[0];
  if (!rec) throw new Error("No pos.config found");
  return rec.id;
}

/** Resolve a pos.payment.method id */
async function getPaymentMethodId() {
  let payMethodId = Number(process.env.POS_PAYMENT_METHOD_ID || 0);
  if (payMethodId) return payMethodId;

  const pm = await odxSearchRead("pos.payment.method", [[["active", "=", true]]], {
    limit: 1,
    fields: ["name"],
  });
  if (pm?.error) throw new Error(pm.error.message);
  const rec = pm.result?.[0];
  if (!rec) throw new Error("No pos.payment.method found");
  return rec.id;
}

/** Get an OPENED session or auto-open if the latest is in opening_control */
export async function getOpenSession() {
  odxInit();
  const configId = await getConfigId();

  // opened?
  let ses = await odxSearchRead(
    "pos.session",
    [[["config_id", "=", configId], ["state", "=", "opened"]]],
    { limit: 1, order: "id desc", fields: ["state", "name"] }
  );
  if (ses?.error) return { ok: false, error: ses.error.message };
  if (ses.result?.[0]) return { ok: true, config_id: configId, session_id: ses.result[0].id };

  // opening_control → open it now
  ses = await odxSearchRead(
    "pos.session",
    [[["config_id", "=", configId], ["state", "=", "opening_control"]]],
    { limit: 1, order: "id desc", fields: ["state", "name"] }
  );
  if (ses?.error) return { ok: false, error: ses.error.message };
  const opening = ses.result?.[0];
  if (opening) {
    const opened = await odxCall("pos.session", opening.id, "action_pos_session_open");
    if (opened?.error) return { ok: false, error: opened.error.message };
    return { ok: true, config_id: configId, session_id: opening.id };
  }

  return { ok: true, config_id: configId, session_id: null };
}

/** Open a new POS session (and ensure it's in opened state) */
export async function openStore() {
  odxInit();
  const s = await getOpenSession();
  if (!s.ok) return s;
  if (s.session_id) return { ok: true, session_id: s.session_id };

  const crt = await odxCreate("pos.session", [{ config_id: s.config_id, name: "POS Session (ODXProxy)" }]);
  if (crt?.error) return { ok: false, error: crt.error.message };
  const sessionId = firstId(crt);
  if (!sessionId) return { ok: false, error: "Failed to create session" };

  const opened = await odxCall("pos.session", sessionId, "action_pos_session_open");
  if (opened?.error) return { ok: false, error: opened.error.message };
  return { ok: true, session_id: sessionId };
}

/** Add a paid order to the current open POS session */
export async function addOrderToSession(cart) {
  odxInit();
  if (!Array.isArray(cart) || cart.length === 0) return { ok: false, error: "Cart is empty" };

  const s = await getOpenSession();
  if (!s.ok) return s;
  if (!s.session_id) return { ok: false, error: "No open POS session. Please OPEN STORE first." };

  const payMethodId = await getPaymentMethodId();

  let total = 0;
  const lines = cart.map((item) => {
    const price = Number(item.price || 0);
    const qty = Number(item.qty || 1);
    const sub = price * qty;
    total += sub;
    return [0, 0, {
      name: item.name || "POS item",
      product_id: item.id,
      price_unit: price,
      qty,
      price_subtotal: sub,
      price_subtotal_incl: sub,
    }];
  });

  const order = await odxCreate("pos.order", [{
    session_id: s.session_id,
    name: "POS Order (ODXProxy)",
    general_note: "Created from demo",
    amount_tax: 0,
    amount_total: total,
    amount_paid: total,
    amount_return: 0,
    state: "paid",
    lines,
    payment_ids: [[0, 0, { amount: total, payment_method_id: payMethodId }]],
  }]);
  if (order?.error) return { ok: false, error: order.error.message };

  // 🔔 Event-driven hook: auto-RFQ for items with internal ref starting "CONS-"
  // Hardcode vendor #7 (Demo) for this showcase
  try {
    await createRFQForConsuFromCart(cart, { vendorId: 7 });
  } catch (e) {
    // Don’t fail the POS order if RFQ creation fails; just log it.
    console.error("[CONS- RFQ] Failed to create RFQ:", e?.message || e);
  }

  return { ok: true, order_id: firstId(order), total };
}

/** Move the open POS session to closing_control and close/post entries */
export async function closeStore() {
  odxInit();
  const s = await getOpenSession();
  if (!s.ok) return s;
  if (!s.session_id) return { ok: false, error: "No open POS session to close." };

  const wr = await odxWrite("pos.session", s.session_id, { state: "closing_control" });
  if (wr?.error) return { ok: false, error: wr.error.message };

  const closed = await odxCall("pos.session", s.session_id, "action_pos_session_closing_control");
  if (closed?.error) return { ok: false, error: closed.error.message };

  return { ok: true, closed_session_id: s.session_id };
}
