export const runtime = "nodejs";
export const revalidate = 0;

import Link from "next/link";
import Navbar from "@/components/navbar";
import { fetchProducts } from "@/services/product";

function m2o(val) {
  if (!val) return null;
  if (Array.isArray(val)) return val[1];
  if (typeof val === "object" && "name" in val) return val.name;
  return String(val);
}

export default async function ProductsPage() {
  let products = [];
  let error = null;

  try {
    products = await fetchProducts({ limit: 100, tz: "Asia/Jakarta" });
  } catch (e) {
    error = e?.message || String(e);
  }

  return (
    <main>
      <Navbar title="Products" theme="dark" />

      {error ? (
        <pre className="text-red-600 p-4">{error}</pre>
      ) : (
        <ul className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <li key={p.id}>
              <Link
                href={`/products/${p.id}`}
                className="block rounded-xl border p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex gap-3">
                  <div className="w-16 h-16 rounded-md overflow-hidden bg-gray-100 shrink-0">
                    {p.image_128 ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`data:image/png;base64,${p.image_128}`}
                        alt={p.name || "product"}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h2 className="text-lg font-semibold truncate">
                        {p.name ?? "(no name)"}
                      </h2>
                      <span className="ml-2 text-[11px] rounded-full border px-2 py-0.5">
                        {p.type || "product"}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-500">
                      {m2o(p.uom_id) || "—"} · {m2o(p.categ_id) || "No category"}
                    </div>
                    <div className="mt-1 text-sm">
                      <span className="font-medium">On hand:</span>{" "}
                      {p.qty_available ?? 0}
                      {"  "}|{" "}
                      <span className="font-medium">Free:</span>{" "}
                      {p.free_qty ?? 0}
                    </div>
                    <div className="mt-1 text-sm text-gray-600">
                      {p.default_code || p.barcode ? (
                        <>
                          {p.default_code && <span>Ref: {p.default_code}</span>}
                          {p.default_code && p.barcode && <span> · </span>}
                          {p.barcode && <span>Barcode: {p.barcode}</span>}
                        </>
                      ) : (
                        <span className="text-gray-400">No internal ref</span>
                      )}
                    </div>
                    <div className="mt-1 text-sm">
                      <span className="font-medium">Price:</span>{" "}
                      {typeof p.list_price === "number" ? p.list_price : "—"}
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
