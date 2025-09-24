export const runtime = "nodejs";
export const revalidate = 0;

import Link from "next/link";
import Navbar from "@/components/navbar";
import { fetchPartners } from "@/services/partner";

export default async function PartnersPage() {
  let partners = [];
  let error = null;

  try {
    partners = await fetchPartners({ limit: 100, tz: "Asia/Jakarta" });
  } catch (e) {
    error = e?.message || String(e);
  }

  return (
    <main>
      <Navbar title="Partners" theme="dark" />

      {error ? (
        <pre className="text-red-600 p-4">{error}</pre>
      ) : (
        <ul className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {partners.map((p) => (
            <li key={p.id}>
              <Link
                href={`/partners/${p.id}`}
                className="block rounded-xl border p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-semibold">
                    {p.name ?? "(no name)"}
                  </h2>
                  <span className="ml-2 text-[11px] rounded-full border px-2 py-0.5">
                    {p.is_company ? "Company" : "Person"}
                  </span>
                </div>
                <div className="mt-1 text-sm text-gray-500">
                  {p.email || "—"}
                </div>
                <div className="mt-1 text-sm text-gray-500">
                  {p.mobile || p.phone || "—"}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
