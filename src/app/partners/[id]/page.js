export const runtime = "nodejs";
export const revalidate = 0;

import { notFound } from "next/navigation";
import Navbar from "@/components/navbar";
import { fetchPartnerById } from "@/services/partner";

function m2o(val) {
  if (!val) return null;
  if (Array.isArray(val)) return val[1];
  if (typeof val === "object" && "name" in val) return val.name;
  return String(val);
}

export default async function PartnerDetailPage({ params }) {
  const { id } = params;
  const partner = await fetchPartnerById(id, { tz: "Asia/Jakarta" });
  if (!partner) notFound();

  const addressLines = [
    [partner.street, partner.street2].filter(Boolean).join(", "),
    [partner.city, m2o(partner.state_id), partner.zip].filter(Boolean).join(", "),
    m2o(partner.country_id),
  ].filter(Boolean);

  return (
    <main>
      <Navbar
        title={partner.name || "Partners"}
        back={{ href: "/partners", label: "Back to partners" }}
        theme="dark"
      />

      <div className="p-6">
        <div className="rounded-2xl border p-6">
          <div className="flex items-start justify-between">
            <h1 className="text-2xl font-bold">{partner.name}</h1>
            <span className="ml-2 text-[11px] rounded-full border px-2 py-0.5">
              {partner.is_company ? "Company" : "Person"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
            <section>
              <h2 className="font-semibold mb-2">Contact</h2>
              <dl className="space-y-1 text-sm">
                <div className="flex"><dt className="w-28 text-gray-500">Email</dt><dd>{partner.email || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Phone</dt><dd>{partner.phone || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Mobile</dt><dd>{partner.mobile || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Website</dt><dd>{partner.website || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Function</dt><dd>{partner.function || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Title</dt><dd>{m2o(partner.title) || "—"}</dd></div>
              </dl>
            </section>

            <section>
              <h2 className="font-semibold mb-2">Company</h2>
              <dl className="space-y-1 text-sm">
                <div className="flex"><dt className="w-28 text-gray-500">Type</dt><dd>{partner.company_type || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Parent</dt><dd>{m2o(partner.parent_id) || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Children</dt><dd>{Array.isArray(partner.child_ids) ? partner.child_ids.length : 0}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">VAT</dt><dd>{partner.vat || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Active</dt><dd>{partner.active ? "Yes" : "No"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Updated</dt><dd>{partner.write_date || "—"}</dd></div>
                <div className="flex"><dt className="w-28 text-gray-500">Created</dt><dd>{partner.create_date || "—"}</dd></div>
              </dl>
            </section>

            <section className="md:col-span-2">
              <h2 className="font-semibold mb-2">Address</h2>
              <div className="text-sm">
                {addressLines.length ? (
                  addressLines.map((l, i) => <div key={i}>{l}</div>)
                ) : (
                  <div>—</div>
                )}
              </div>
            </section>

            <section className="md:col-span-2">
              <h2 className="font-semibold mb-2">Tags / Categories</h2>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(partner.category_id) && partner.category_id.length
                  ? partner.category_id.map((c) => (
                      <span key={Array.isArray(c) ? c[0] : c} className="text-xs rounded-full border px-2 py-0.5">
                        {Array.isArray(c) ? c[1] : c}
                      </span>
                    ))
                  : <span className="text-sm text-gray-500">—</span>}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
