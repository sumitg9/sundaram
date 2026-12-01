import { NextResponse } from "next/server";
import { getCurrentStaffUser, hasAnyRole } from "@/lib/auth/roles";
import { getAdminEnquiries } from "@/lib/data/admin-queries";

function csvEscape(val: string | null | undefined): string {
  const s = String(val ?? "");
  // Guard against spreadsheet formula injection
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  const staff = await getCurrentStaffUser();
  if (!staff || !hasAnyRole(staff, ["super_admin", "sales_manager"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const enquiries = await getAdminEnquiries();

  const headers = [
    "Reference",
    "Date",
    "Type",
    "Status",
    "Contact Person",
    "Business Name",
    "Email",
    "Phone",
    "City",
    "State",
    "Country",
    "Business Type",
    "Categories",
    "Estimated Quantity",
    "Purchase Frequency",
    "Products",
    "Assigned To",
    "Message",
  ];

  const rows = enquiries.map((e) => [
    csvEscape(e.reference_code),
    csvEscape(e.created_at),
    csvEscape(e.enquiry_type),
    csvEscape(e.status),
    csvEscape(e.contact_person),
    csvEscape(e.business_name),
    csvEscape(e.email),
    csvEscape(e.phone),
    csvEscape(e.city),
    csvEscape(e.state),
    csvEscape(e.country),
    csvEscape(e.business_type),
    csvEscape((e.interested_categories ?? []).join("; ")),
    csvEscape(e.estimated_order_quantity),
    csvEscape(e.expected_purchase_frequency),
    csvEscape(
      (e.products ?? [])
        .map((p) => `${p.product_name}${p.sku ? ` (${p.sku})` : ""}`)
        .join("; ")
    ),
    csvEscape(e.assignment?.assignee?.full_name || ""),
    csvEscape(e.message),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sundaram-enquiries-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
