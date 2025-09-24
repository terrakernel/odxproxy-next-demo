export const runtime = "nodejs";
export const revalidate = 0;

import { notFound } from "next/navigation";
import Navbar from "@/components/navbar";
import { fetchProductById } from "@/services/product";

function m2o(val) {
  if (!val) return null;
  if (Array.isArray(val)) return val[1];
  if (typeof val === "object" && "name" in val) return val.name;
  return String(val);
}

export default async function ProductDetailPage({ params }) {
  const { id } = params;
  const p = await fetchProductById(id, { tz: "Asia/Jakarta" });
  if (!p) notFound();

  const hasImg = Boolean(p.image_1920);

  return (
    <main>
      <Navbar
        title={p.name || "Product"}
        back={{ href: "/products", label: "Back to products" }}
        theme="dark"
      />

      <div className="p-6">
        <div className="rounded-2xl border p-6">
          <div className="flex gap-6">
            <div className="w-40 h-40 rounded-lg overflow-hidden bg-gray-100 shrink-0">
              {hasImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`data:image/png;base64,${p.image_1920}`}
                  alt={p.name || "product"}
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>

            <div className="flex-1">
              <div className="flex items-start justify-between">
                <h1 className="text-2xl font-bold">{p.name}</h1>
                <span className="ml-2 text-[11px] rounded-full border px-2 py-0.5">
                  {p.type || "product"}
                </span>
              </div>

              <div className="mt-2 text-sm text-gray-700">
                {p.description_sale || p.description || "—"}
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                <section>
                  <h2 className="font-semibold mb-2">General</h2>
                  <dl className="space-y-1 text-sm">
                    <div className="flex"><dt className="w-32 text-gray-500">UoM</dt><dd>{m2o(p.uom_id) || "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Purchase UoM</dt><dd>{m2o(p.uom_po_id) || "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Category</dt><dd>{m2o(p.categ_id) || "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Ref</dt><dd>{p.default_code || "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Barcode</dt><dd>{p.barcode || "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Variants</dt><dd>{p.product_variant_count ?? 0}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Active</dt><dd>{p.active ? "Yes" : "No"}</dd></div>
                  </dl>
                </section>

                <section>
                  <h2 className="font-semibold mb-2">Pricing</h2>
                  <dl className="space-y-1 text-sm">
                    <div className="flex"><dt className="w-32 text-gray-500">Sale Price</dt><dd>{typeof p.list_price === "number" ? p.list_price : "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Cost</dt><dd>{typeof p.standard_price === "number" ? p.standard_price : "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Weight</dt><dd>{p.weight ?? "—"}</dd></div>
                    <div className="flex"><dt className="w-32 text-gray-500">Volume</dt><dd>{p.volume ?? "—"}</dd></div>
                  </dl>
                </section>

                <section className="md:col-span-2">
                  <h2 className="font-semibold mb-2">Stock</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="rounded-lg border p-3">
                      <div className="text-gray-500">On hand</div>
                      <div className="text-lg font-semibold">{p.qty_available ?? 0}</div>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-gray-500">Forecasted</div>
                      <div className="text-lg font-semibold">{p.virtual_available ?? 0}</div>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-gray-500">Incoming</div>
                      <div className="text-lg font-semibold">{p.incoming_qty ?? 0}</div>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-gray-500">Outgoing</div>
                      <div className="text-lg font-semibold">{p.outgoing_qty ?? 0}</div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
