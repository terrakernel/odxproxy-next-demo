import { odxInit, odxSearchRead } from "@/services/odx";

/** Fetch a list of person partners (not companies) */
export async function fetchPartners({ limit = 100, tz = "Asia/Jakarta" } = {}) {
  odxInit();

  const res = await odxSearchRead(
    "res.partner",
    [[["is_company", "=", false]]],
    {
      limit,
      context: { tz },
      fields: ["name", "email", "is_company", "phone", "mobile"],
    }
  );

  if (res?.error) throw new Error(res.error?.message || "ODX error");
  return res?.result ?? [];
}

/** Fetch a single partner by id with detailed fields */
export async function fetchPartnerById(id, { tz = "Asia/Jakarta" } = {}) {
  odxInit();

  const res = await odxSearchRead(
    "res.partner",
    [[["id", "=", Number(id)]]],
    {
      limit: 1,
      context: { tz },
      fields: [
        "name",
        "email",
        "phone",
        "mobile",
        "is_company",
        "company_type",
        "parent_id",
        "child_ids",
        "vat",
        "street",
        "street2",
        "city",
        "state_id",
        "zip",
        "country_id",
        "website",
        "function",
        "title",
        "category_id",
        "active",
        "create_date",
        "write_date",
      ],
    }
  );

  if (res?.error) throw new Error(res.error?.message || "ODX error");
  return (res?.result ?? [])[0] || null;
}
