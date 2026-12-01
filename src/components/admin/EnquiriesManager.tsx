"use client";

import { RefreshCw, Search, Trash2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ContactActions } from "@/components/admin/ContactActions";
import { DetailRow, EmptyState, Pagination, StatusBadge } from "@/components/admin/ui";
import { useAdminList, useDebounced } from "@/components/admin/useAdminList";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { apiFetch } from "@/lib/client-api";
import { ENQUIRY_STATUSES, categoryLabel } from "@/lib/constants";
import { cn, formatDateTime } from "@/lib/utils";
import { adminReplyMessage } from "@/lib/whatsapp";
import type { EnquiryDTO } from "@/types";

type Facets = { countries: string[]; products: string[] };

const selectCls =
  "h-10 rounded-[3px] border border-navy-900/15 bg-white px-3 text-sm text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15";

export function EnquiriesManager() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [product, setProduct] = useState("");
  const [country, setCountry] = useState("");
  const [page, setPage] = useState(1);
  const debouncedQ = useDebounced(q);
  const [openId, setOpenId] = useState<string | null>(params.get("open"));

  const { data, setData, loading, error, reload } = useAdminList<EnquiryDTO, Facets>("/api/admin/enquiries", {
    q: debouncedQ,
    status,
    product,
    country,
    page,
    pageSize: 20,
  });

  const resetPage = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  const closeDetail = () => {
    setOpenId(null);
    if (params.get("open")) router.replace(pathname, { scroll: false });
  };

  const onUpdated = (e: EnquiryDTO) =>
    setData((d) => (d ? { ...d, items: d.items.map((x) => (x.id === e.id ? e : x)) } : d));

  const onDeleted = (id: string) => {
    setData((d) => (d ? { ...d, items: d.items.filter((x) => x.id !== id), total: d.total - 1 } : d));
    closeDetail();
  };

  const items = data?.items ?? [];

  return (
    <div className="rounded-md border border-navy-900/10 bg-white">
      <div className="flex flex-col gap-3 border-b border-navy-900/8 p-4 sm:p-5 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => resetPage(setQ)(e.target.value)}
            placeholder="Search name, company, email, phone or enquiry ID"
            aria-label="Search enquiries"
            className={cn(selectCls, "w-full pl-9")}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
          <select value={status} onChange={(e) => resetPage(setStatus)(e.target.value)} className={selectCls} aria-label="Filter by status">
            <option value="">All statuses</option>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select value={product} onChange={(e) => resetPage(setProduct)(e.target.value)} className={cn(selectCls, "lg:max-w-48")} aria-label="Filter by product">
            <option value="">All products</option>
            {data?.facets.products.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select value={country} onChange={(e) => resetPage(setCountry)(e.target.value)} className={cn(selectCls, "lg:max-w-44")} aria-label="Filter by country">
            <option value="">All countries</option>
            {data?.facets.countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <Button variant="outline" onClick={() => void reload()} aria-label="Refresh" className="h-10">
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {error ? (
        <div className="p-8 text-center text-sm text-red-700">{error}</div>
      ) : loading && !data ? (
        <div className="flex justify-center p-16">
          <Spinner />
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No enquiries found" description={q || status || product || country ? "Try adjusting your search or filters." : "Quote requests from the website will appear here."} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy-900/8 bg-salt text-xs font-semibold tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Enquiry</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Country</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Received</th>
                </tr>
              </thead>
              <tbody className={cn("divide-y divide-navy-900/8", loading && "opacity-60")}>
                {items.map((e) => (
                  <tr key={e.id} onClick={() => setOpenId(e.id)} className="cursor-pointer hover:bg-salt">
                    <td className="px-5 py-3.5">
                      <button type="button" className="font-mono text-[13px] font-semibold text-navy-800 hover:underline" onClick={() => setOpenId(e.id)}>
                        {e.enquiryId}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{e.fullName}</p>
                      <p className="text-xs text-muted">{e.companyName}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-navy-900">{e.productInterestedIn}</p>
                      {e.estimatedQuantity && (
                        <p className="text-xs text-muted">
                          {e.estimatedQuantity} {e.quantityUnit}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-navy-900">{e.country}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={e.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs whitespace-nowrap text-muted">{formatDateTime(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className={cn("divide-y divide-navy-900/8 md:hidden", loading && "opacity-60")}>
            {items.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => setOpenId(e.id)} className="block w-full px-4 py-4 text-left hover:bg-salt">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">{e.fullName}</p>
                      <p className="truncate text-xs text-muted">{e.companyName}</p>
                    </div>
                    <StatusBadge status={e.status} />
                  </div>
                  <p className="mt-2 truncate text-[13px] text-navy-900">
                    {e.productInterestedIn} · {e.country}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {e.enquiryId} · {formatDateTime(e.createdAt)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={data?.page ?? 1} pages={data?.pages ?? 1} total={data?.total ?? 0} onChange={setPage} />
        </>
      )}

      <EnquiryDetail id={openId} initial={items.find((x) => x.id === openId) ?? null} onClose={closeDetail} onUpdated={onUpdated} onDeleted={onDeleted} />
    </div>
  );
}

function EnquiryDetail({
  id,
  initial,
  onClose,
  onUpdated,
  onDeleted,
}: {
  id: string | null;
  initial: EnquiryDTO | null;
  onClose: () => void;
  onUpdated: (e: EnquiryDTO) => void;
  onDeleted: (id: string) => void;
}) {
  const [enquiry, setEnquiry] = useState<EnquiryDTO | null>(initial);
  const [notes, setNotes] = useState(initial?.adminNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (id !== loadedFor) {
    setLoadedFor(id);
    setEnquiry(initial);
    setNotes(initial?.adminNotes ?? "");
  }

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const hasInitial = !!initial;
  useEffect(() => {
    if (!id || hasInitial) return;
    let cancelled = false;
    apiFetch<EnquiryDTO>(`/api/admin/enquiries/${id}`)
      .then((e) => {
        if (cancelled) return;
        setEnquiry(e);
        setNotes(e.adminNotes);
      })
      .catch((err: Error) => {
        if (!cancelled) {
          toast.error(err.message);
          onCloseRef.current();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, hasInitial]);

  async function update(patch: { status?: string; adminNotes?: string }, message: string) {
    if (!enquiry) return;
    setSaving(true);
    try {
      const updated = await apiFetch<EnquiryDTO>(`/api/admin/enquiries/${enquiry.id}`, { method: "PATCH", json: patch });
      setEnquiry(updated);
      onUpdated(updated);
      toast.success(message);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!enquiry) return;
    try {
      await apiFetch(`/api/admin/enquiries/${enquiry.id}`, { method: "DELETE" });
      toast.success("Enquiry deleted");
      setConfirmDelete(false);
      onDeleted(enquiry.id);
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const e = enquiry;
  return (
    <>
      <Modal
        open={!!id}
        onClose={onClose}
        title={e ? e.fullName : "Enquiry"}
        description={e ? `${e.enquiryId} · received ${formatDateTime(e.createdAt)}` : undefined}
        dismissible={!saving}
      >
        {!e ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label htmlFor="enquiry-status" className="text-sm font-semibold text-navy-900">
                Status
              </label>
              <select
                id="enquiry-status"
                value={e.status}
                disabled={saving}
                onChange={(ev) => void update({ status: ev.target.value }, "Status updated")}
                className={cn(selectCls, "sm:w-56")}
              >
                {ENQUIRY_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {saving && <Spinner />}
            </div>

            <ContactActions
              name={e.fullName}
              email={e.email}
              phone={e.phone}
              whatsappMessage={adminReplyMessage(e.fullName.split(" ")[0], e.enquiryId)}
            />

            <dl className="divide-y divide-navy-900/8 border-y border-navy-900/8">
              <DetailRow label="Company">{e.companyName}</DetailRow>
              <DetailRow label="Email">{e.email}</DetailRow>
              <DetailRow label="Phone / WhatsApp">{e.phone}</DetailRow>
              <DetailRow label="Country">{e.country}</DetailRow>
              <DetailRow label="Category">{e.productCategory === "other" ? "Multiple / Not sure yet" : categoryLabel(e.productCategory)}</DetailRow>
              <DetailRow label="Product">{e.productInterestedIn}</DetailRow>
              <DetailRow label="Quantity">{e.estimatedQuantity ? `${e.estimatedQuantity} ${e.quantityUnit}` : ""}</DetailRow>
              <DetailRow label="Packaging">{e.packagingPreference}</DetailRow>
              <DetailRow label="Destination port">{e.destinationPort}</DetailRow>
              <DetailRow label="Message">{e.message && <span className="whitespace-pre-line">{e.message}</span>}</DetailRow>
              <DetailRow label="Source">{e.source}</DetailRow>
              <DetailRow label="Last updated">{formatDateTime(e.updatedAt)}</DetailRow>
            </dl>

            <div>
              <label htmlFor="enquiry-notes" className="text-sm font-semibold text-navy-900">
                Internal notes
              </label>
              <p className="text-xs text-muted">Only visible to admins.</p>
              <textarea
                id="enquiry-notes"
                value={notes}
                onChange={(ev) => setNotes(ev.target.value)}
                rows={4}
                maxLength={5000}
                className="mt-2 w-full rounded-[3px] border border-navy-900/15 bg-white px-3 py-2.5 text-sm text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
              />
              <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <Button variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-4 w-4" /> Delete enquiry
                </Button>
                <Button onClick={() => void update({ adminNotes: notes }, "Notes saved")} disabled={saving || notes === e.adminNotes}>
                  Save notes
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this enquiry?"
        message={
          <>
            Enquiry <strong>{e?.enquiryId}</strong> from {e?.fullName} will be permanently deleted. This cannot be undone.
          </>
        }
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />
    </>
  );
}
