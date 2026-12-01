"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Download,
  Eye,
  MessageSquarePlus,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import type { Enquiry, EnquiryStatus, StaffUser } from "@/types/database";
import {
  addEnquiryNoteAction,
  assignEnquiryAction,
  updateEnquiryStatusAction,
} from "@/app/admin/enquiries/actions";
import {
  formatDate,
  formatEnquiryStatus,
  formatEnquiryType,
} from "@/lib/utils";

const ALL_STATUSES: EnquiryStatus[] = [
  "new",
  "contacted",
  "follow_up_required",
  "quotation_sent",
  "negotiation",
  "converted",
  "lost",
  "closed",
];

const ALL_TYPES = [
  "general",
  "product",
  "retail",
  "wholesale",
  "distribution",
  "bulk_order",
  "corporate_gifting",
];

export function EnquiryCrmManager({
  enquiries,
  salesStaff,
}: {
  enquiries: Enquiry[];
  salesStaff: StaffUser[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [submittingNote, setSubmittingNote] = useState(false);

  const detailRef = useRef<HTMLDialogElement>(null);

  const selected = useMemo(
    () => enquiries.find((e) => e.id === selectedId) ?? null,
    [enquiries, selectedId]
  );

  const filtered = useMemo(() => {
    return enquiries.filter((e) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          e.reference_code.toLowerCase().includes(q) ||
          e.contact_person.toLowerCase().includes(q) ||
          (e.business_name ?? "").toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.phone.toLowerCase().includes(q) ||
          (e.city ?? "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (typeFilter !== "all" && e.enquiry_type !== typeFilter) return false;
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (fromDate && new Date(e.created_at) < new Date(fromDate)) return false;
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        if (new Date(e.created_at) > end) return false;
      }
      return true;
    });
  }, [enquiries, search, typeFilter, statusFilter, fromDate, toDate]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of ALL_STATUSES) map[s] = 0;
    for (const e of enquiries) map[e.status] = (map[e.status] ?? 0) + 1;
    return map;
  }, [enquiries]);

  async function handleStatusChange(enquiryId: string, status: EnquiryStatus) {
    const res = await updateEnquiryStatusAction(enquiryId, status);
    if (res.error) toast.error(res.error);
    else {
      toast.success(`Lead moved to ${formatEnquiryStatus(status)}.`);
      router.refresh();
    }
  }

  async function handleAssign(enquiryId: string, userId: string) {
    const res = await assignEnquiryAction(enquiryId, userId);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Lead assignment updated.");
      router.refresh();
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteText.trim()) return;
    setSubmittingNote(true);
    try {
      const res = await addEnquiryNoteAction(
        selected.id,
        noteText,
        selected.status
      );
      if (res.error) toast.error(res.error);
      else {
        toast.success("Internal note added.");
        setNoteText("");
        router.refresh();
      }
    } finally {
      setSubmittingNote(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
            Enquiry &amp; Wholesale CRM
          </h1>
          <p className="text-sm text-muted">
            Track wholesale, distributor, retail, and product enquiries with
            internal notes, lead assignment, and CSV export.
          </p>
        </div>

        <a
          href="/api/admin/enquiries/export"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-ivory-light hover:bg-plum-deep"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {/* Pipeline Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(statusFilter === s ? "all" : s)}
            className={`rounded-xl border p-3 text-left transition ${
              statusFilter === s
                ? "border-plum bg-plum text-ivory-light"
                : "border-border-warm bg-white hover:border-gold"
            }`}
          >
            <p className="text-[11px] opacity-80 truncate">
              {formatEnquiryStatus(s)}
            </p>
            <p className="font-serif text-2xl font-semibold mt-0.5">
              {statusCounts[s] ?? 0}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <search className="rounded-2xl border border-border-warm bg-white p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search enquiries"
            placeholder="Name, business, ref, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-10 rounded-lg border border-border-warm pl-9 pr-3 text-sm"
          />
        </div>

        <select
          aria-label="Filter by enquiry type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
        >
          <option value="all">All Enquiry Types</option>
          {ALL_TYPES.map((t) => (
            <option key={t} value={t}>
              {formatEnquiryType(t)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by lead status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {formatEnquiryStatus(s)}
            </option>
          ))}
        </select>

        <input
          type="date"
          aria-label="From date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
        />

        <input
          type="date"
          aria-label="To date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
        />
      </search>

      {/* Enquiries Table */}
      <div className="rounded-2xl border border-border-warm bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-warm bg-ivory/60 text-xs uppercase text-muted">
              <th scope="col" className="py-3 px-4">Ref</th>
              <th scope="col" className="py-3 px-4">Contact / Business</th>
              <th scope="col" className="py-3 px-4">Type</th>
              <th scope="col" className="py-3 px-4">Order Qty</th>
              <th scope="col" className="py-3 px-4">Status</th>
              <th scope="col" className="py-3 px-4">Assigned</th>
              <th scope="col" className="py-3 px-4">Date</th>
              <th scope="col" className="py-3 px-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-muted">
                  No enquiries match the active filters.
                </td>
              </tr>
            ) : (
              filtered.map((e) => (
                <tr key={e.id} className="hover:bg-ivory/35">
                  <td className="py-3 px-4 font-mono text-xs text-plum">
                    {e.reference_code}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-plum-deep">
                      {e.contact_person}
                    </p>
                    <p className="text-xs text-muted">
                      {e.business_name || e.email}
                      {e.city ? ` • ${e.city}` : ""}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {formatEnquiryType(e.enquiry_type)}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted">
                    {e.estimated_order_quantity || "—"}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Update status for ${e.reference_code}`}
                      value={e.status}
                      onChange={(ev) =>
                        handleStatusChange(e.id, ev.target.value as EnquiryStatus)
                      }
                      className="rounded-full border border-border-warm bg-ivory px-2.5 py-1 text-xs font-semibold text-plum"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {formatEnquiryStatus(s)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {e.assignment?.assignee?.full_name || (
                      <span className="text-muted">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted whitespace-nowrap">
                    {formatDate(e.created_at)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(e.id);
                        detailRef.current?.showModal();
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border-warm px-3 py-1.5 text-xs font-semibold hover:bg-ivory"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Open
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Lead Inspector Dialog */}
      <dialog
        ref={detailRef}
        aria-labelledby="lead-detail-title"
        onClose={() => setSelectedId(null)}
        className="m-auto w-[min(95vw,50rem)] max-h-[90vh] overflow-y-auto rounded-2xl border border-gold/30 bg-ivory-light p-6 sm:p-7 shadow-2xl"
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-border-warm pb-4">
              <div>
                <p className="font-mono text-xs text-terracotta font-semibold">
                  {selected.reference_code} •{" "}
                  {formatEnquiryType(selected.enquiry_type)}
                </p>
                <h1
                  id="lead-detail-title"
                  className="font-serif text-3xl font-semibold text-plum-deep"
                >
                  {selected.business_name || selected.contact_person}
                </h1>
                <p className="text-xs text-muted mt-0.5">
                  Contact: {selected.contact_person} • Submitted{" "}
                  {formatDate(selected.created_at)}
                </p>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close lead details"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-warm"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Customer & Trade Details */}
            <dl className="grid sm:grid-cols-2 gap-3 rounded-xl border border-border-warm bg-white p-4 text-xs">
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="font-semibold text-charcoal">{selected.email}</dd>
              </div>
              <div>
                <dt className="text-muted">Phone / WhatsApp</dt>
                <dd className="font-semibold text-charcoal">{selected.phone}</dd>
              </div>
              <div>
                <dt className="text-muted">Location</dt>
                <dd className="font-semibold text-charcoal">
                  {[selected.city, selected.state, selected.country]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Business Type &amp; Frequency</dt>
                <dd className="font-semibold text-charcoal">
                  {[selected.business_type, selected.expected_purchase_frequency]
                    .filter(Boolean)
                    .join(" • ") || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Estimated Order Quantity</dt>
                <dd className="font-semibold text-charcoal">
                  {selected.estimated_order_quantity || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Interested Categories</dt>
                <dd className="font-semibold text-charcoal">
                  {selected.interested_categories?.length
                    ? selected.interested_categories.join(", ")
                    : "—"}
                </dd>
              </div>
            </dl>

            {/* Requested Products */}
            {selected.products && selected.products.length > 0 && (
              <div className="rounded-xl border border-border-warm bg-white p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-plum">
                  Requested Products
                </p>
                <ul className="space-y-1 text-sm">
                  {selected.products.map((prod) => (
                    <li key={prod.id} className="flex justify-between">
                      <span className="font-medium">{prod.product_name}</span>
                      <span className="font-mono text-xs text-muted">
                        {prod.sku || ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Message */}
            <div className="rounded-xl border border-border-warm bg-white p-4 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Customer Message
              </p>
              <p className="text-sm text-charcoal whitespace-pre-line">
                {selected.message}
              </p>
            </div>

            {/* Workflow Controls: Status & Sales Assignment */}
            <div className="grid sm:grid-cols-2 gap-4 rounded-xl border border-border-warm bg-white p-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Pipeline Status
                </label>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selected.id,
                      e.target.value as EnquiryStatus
                    )
                  }
                  className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {formatEnquiryStatus(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold mb-1">
                  <UserCheck className="h-3.5 w-3.5 text-plum" aria-hidden="true" />
                  Assign to Sales Manager
                </label>
                <select
                  value={selected.assignment?.assigned_to || ""}
                  onChange={(e) => handleAssign(selected.id, e.target.value)}
                  className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
                >
                  <option value="">Unassigned</option>
                  {salesStaff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.roles.join(", ")})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Internal Notes & History */}
            <div className="rounded-xl border border-border-warm bg-white p-4 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-plum">
                Internal CRM Notes &amp; History
              </p>

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Log a call summary, quotation sent, or follow-up reminder..."
                  className="flex-1 min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={submittingNote || !noteText.trim()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-plum px-4 text-xs font-semibold text-ivory-light disabled:opacity-50"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Note
                </button>
              </form>

              <ul className="space-y-2.5 max-h-60 overflow-y-auto">
                {(selected.notes ?? []).length === 0 ? (
                  <li className="text-xs text-muted">No internal notes yet.</li>
                ) : (
                  (selected.notes ?? []).map((n) => (
                    <li
                      key={n.id}
                      className="rounded-lg bg-ivory/65 p-3 text-xs space-y-1 border border-border-warm"
                    >
                      <div className="flex items-center justify-between text-muted">
                        <span className="font-semibold text-plum-deep">
                          {n.author?.full_name || "Admin"}
                        </span>
                        <span>{formatDate(n.created_at)}</span>
                      </div>
                      <p className="text-charcoal">{n.note}</p>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
