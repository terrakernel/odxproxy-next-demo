"use client";

import { useMemo, useState, useEffect } from "react";
import { addOrderToSession, getOpenSession, openStore, closeStore, opnameAdjust, manufactureQuick } from "@/app/pos/actions";
import Navbar from "../navbar";
import LoadingOverlay from "../LoadingOverlay";

const nf = new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
function fmt(n) {
  if (typeof n !== "number") n = Number(n || 0);
  return nf.format(n);
}

export default function PosClient({ products }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sessionId, setSessionId] = useState(null);

  const total = useMemo(
    () => cart.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0),
    [cart]
  );

  useEffect(() => {
    (async () => {
      const res = await getOpenSession();
      if (res?.ok) setSessionId(res.session_id || null);
    })();
  }, []);

  function addToCart(p) {
    const price = Number(p.lst_price || 0);
    const type = p.type || "product";
    const available = Number(p.qty_available || 0);

    setCart((prev) => {
      const found = prev.find((it) => it.id === p.id);
      if (found) {
        return prev.map((it) =>
          it.id === p.id
            ? {
                ...it,
                qty: it.qty + 1,
                type: it.type ?? type,
                available: typeof it.available === "number" ? it.available : available,
              }
            : it
        );
      }
      return [
        ...prev,
        {
          id: p.id,
          name: p.name,
          price,
          qty: 1,
          type,
          available,
        },
      ];
    });
    setCartOpen(true);
  }

  function changeQty(id, delta) {
    setCart((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, qty: Math.max(1, it.qty + delta) } : it))
        .filter((it) => it.qty > 0)
    );
  }

  function removeItem(id) {
    setCart((prev) => prev.filter((it) => it.id !== id));
  }

  async function onCheckout() {
    try {
      setBusy(true); setMessage("");
      if (!sessionId) throw new Error("No open session. Please OPEN STORE first.");
      const payload = cart.map(it => ({ id: it.id, name: it.name, qty: it.qty, price: it.price }));
      const res = await addOrderToSession(payload);
      if (!res?.ok) throw new Error(res?.error || "Add order failed");
      setMessage(`Order #${res.order_id} added to session ${sessionId}. Total ${fmt(res.total)}`);
      setCart([]);
    } catch (e) {
      setMessage(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenStore() {
    try {
      setBusy(true); setMessage("");
      const res = await openStore();
      if (!res?.ok) throw new Error(res?.error || "Failed to open store");
      setSessionId(res.session_id || null);
      setMessage(`Store opened (session #${res.session_id}).`);
    } catch (e) {
      setMessage(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function handleCloseStore() {
    try {
      setBusy(true); setMessage("");
      const res = await closeStore();
      if (!res?.ok) throw new Error(res?.error || "Failed to close store");
      setSessionId(null);
      setMessage(`Store closed (session #${res.closed_session_id}).`);
    } catch (e) {
      setMessage(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function onOpname(productId, suggestedQty) {
    try {
      setBusy(true);
      setMessage("");

      const input = window.prompt("Set counted on-hand quantity:", String(suggestedQty ?? 0));
      if (input == null) return;
      const newQty = Number(input);
      if (Number.isNaN(newQty) || newQty < 0) throw new Error("Invalid quantity");

      const res = await opnameAdjust({ productId, newQty });
      if (!res?.ok) throw new Error(res?.error || "Opname failed");

      setMessage(`Opname OK. Quant ${res.quant_id} at location ${res.location_id} set to ${res.new_qty}.`);

      setCart(prev => prev.map(it => it.id === productId ? { ...it, available: newQty } : it));
    } catch (e) {
      setMessage(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  function onOpnameFromCard(p) {
    onOpname(p.id, Number(p.qty_available || 0));
  }

  function onOpnameFromCart(it) {
    onOpname(it.id, Number(it.qty));
  }

  function bomIdList(p) {
    const raw = p?.bom_ids ?? [];
    return raw
      .map(x => (Array.isArray(x) ? x[0] : x))
      .filter(id => typeof id === "number" && id > 0);
  }

  async function onProduceFromCard(p) {
    try {
      setBusy(true);
      setMessage("");
      const bomIds = bomIdList(p);
      if (!bomIds.length) throw new Error("No BoM on this product (bom_ids is empty).");

      let bomId = null;
      if (bomIds.length === 1) {
        bomId = bomIds[0];
      } else {
        const choice = window.prompt(
          "Choose BoM:\n" + bomIds.map((id, i) => `${i + 1}. #${id}`).join("\n"),
          "1"
        );
        if (choice == null) return;
        const idx = Number(choice) - 1;
        if (!(idx >= 0 && idx < bomIds.length)) throw new Error("Invalid selection");
        bomId = bomIds[idx];
      }

      const defQty = 1;
      const input = window.prompt(`Produce quantity for "${p.name}"`, String(defQty));
      if (input == null) return;
      const qty = Number(input);
      if (Number.isNaN(qty) || qty <= 0) throw new Error("Invalid quantity");

      const res = await manufactureQuick({ productId: p.id, qty, bomId });
      if (!res?.ok) throw new Error(res?.error || "Manufacturing failed");

      setMessage(`MO #${res.mo_id} created & finished for ${res.qty} unit(s).`);
    } catch (e) {
      setMessage(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative">
      <Navbar
        title="POS"
        status={sessionId ? `Session: #${sessionId}` : "No open session"}
        theme="dark"
        actions={[
          sessionId
            ? { label: "CLOSE STORE", onClick: handleCloseStore, disabled: busy }
            : { label: "OPEN STORE", onClick: handleOpenStore, disabled: busy },
          { label: cartOpen ? "Hide Cart" : `Show Cart (${cart.length})`, onClick: () => setCartOpen(v => !v) },
        ]}
      />

      {busy && <LoadingOverlay />}

      <div className={`transition-all w-full duration-300 px-4`}>
        <div className={`grid grid-cols-12 gap-4 ${cartOpen ? "mr-[500px]" : ""}`}>
          {products.map((p) => (
            <div key={p.id} className="relative col-span-3 rounded-xl border p-3 hover:shadow-sm transition-shadow">
              <div className="absolute right-2 top-2 py-1 px-2 text-[10px] border-1 border-white rounded-md">{p.type}</div>
              <div className="font-medium line-clamp-2 min-h-[2.5rem]">{p.name}</div>
              <div className="text-sm text-gray-500">
                {p.default_code ? `Ref: ${p.default_code}` : p.barcode || "—"}
              </div>
              <div className="flex justify-between">
                <div className="mt-1 text-sm">
                  <span>{p.seller_ids}</span>
                  <span className="font-semibold">{fmt(p.lst_price)}</span>
                  <span className="text-gray-500"> · On hand: {fmt(p.qty_available ?? 0)}</span>
                </div>
                {p.bom_count > 0 && (
                  <button
                    className="rounded-md border px-3 py-1.5 text-sm hover:shadow"
                    onClick={() => onProduceFromCard(p)}
                    title="Stock count (opname)"
                  >
                    Produksi
                  </button>
                )}
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  className="w-full rounded-md border px-3 py-1.5 text-sm hover:shadow"
                  onClick={() => addToCart(p)}
                >
                  Add
                </button>

                {p.type === "consu" && (
                  <button
                    className="rounded-md border px-3 py-1.5 text-sm hover:shadow"
                    onClick={() => onOpnameFromCard(p)}
                    title="Stock count (opname)"
                  >
                    Opname
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* right drawer (fixed), max 500px */}
      <aside
        className={`fixed right-0 top-0 h-full w-full md:w-[500px] max-w-[500px] border-l bg-slate-900 shadow-xl transition-transform duration-300 ${
          cartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="font-semibold">Cart</div>
            <button
              onClick={() => setCartOpen(false)}
              className="rounded-md border px-2 py-1 text-sm hover:shadow"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4">
            {cart.length === 0 ? (
              <div className="text-sm text-gray-500">No items</div>
            ) : (
              <ul className="space-y-3">
                {cart.map((it) => (
                  <li key={it.id} className="rounded-lg border p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{it.name}</div>
                        <div className="text-xs text-gray-500">Price: {fmt(it.price)}</div>
                      </div>
                      {it.type === "consu" && (it.qty > (it.available ?? 0)) && (
                        <button
                          onClick={() => onOpnameFromCart(it)}
                          className="ml-2 rounded border px-2 py-1 text-xs"
                          title="Adjust stock to meet ordered qty"
                        >
                          Opname to {it.qty}
                        </button>
                      )}
                      <button
                        onClick={() => removeItem(it.id)}
                        className="text-xs text-gray-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => changeQty(it.id, -1)}
                        className="rounded border px-2 py-1 text-sm"
                      >
                        −
                      </button>
                      <div className="w-10 text-center">{it.qty}</div>
                      <button
                        onClick={() => changeQty(it.id, +1)}
                        className="rounded border px-2 py-1 text-sm"
                      >
                        +
                      </button>
                      <div className="ml-auto text-sm">
                        Subtotal: <span className="font-semibold">{fmt(it.qty * it.price)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-4 border-t">
            <div className="flex items-center justify-between">
              <div className="text-sm">Total</div>
              <div className="text-lg font-semibold" suppressHydrationWarning>{fmt(total)}</div>
            </div>

            {message && <div className="mt-2 text-xs text-gray-600">{message}</div>}

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setCart([])}
                className="rounded-md border px-3 py-2 text-sm hover:shadow"
                disabled={busy || cart.length === 0}
              >
                Clear
              </button>
              <button
                onClick={onCheckout}
                className="ml-auto rounded-md border px-3 py-2 text-sm hover:shadow disabled:opacity-60"
                disabled={busy || cart.length === 0}
              >
                {busy ? "Processing..." : "Checkout"}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
