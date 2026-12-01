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
import { APPOINTMENT_STATUSES, MEETING_TYPES } from "@/lib/constants";
import { cn, formatCalendarDate, formatDateTime } from "@/lib/utils";
import { adminReplyMessage } from "@/lib/whatsapp";
import type { AppointmentDTO } from "@/types";

type Facets = { countries: string[]; statusCounts: Record<string, number> };

const selectCls =
  "h-10 rounded-[3px] border border-navy-900/15 bg-white px-3 text-sm text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15";

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "Confirmed", label: "Confirmed" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
];

export function AppointmentsManager() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [meetingType, setMeetingType] = useState("");
  const [country, setCountry] = useState("");
  const [page, setPage] = useState(1);
  const debouncedQ = useDebounced(q);
  const [openId, setOpenId] = useState<string | null>(params.get("open"));

  const { data, setData, loading, error, reload } = useAdminList<AppointmentDTO, Facets>("/api/admin/appointments", {
    q: debouncedQ,
    status,
    meetingType,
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

  const onUpdated = (a: AppointmentDTO) => {
    setData((d) => (d ? { ...d, items: d.items.map((x) => (x.id === a.id ? a : x)) } : d));
    void reload();
  };

  const onDeleted = (id: string) => {
    setData((d) => (d ? { ...d, items: d.items.filter((x) => x.id !== id), total: d.total - 1 } : d));
    closeDetail();
    void reload();
  };

  const counts = data?.facets.statusCounts ?? {};
  const countFor = (value: string) => {
    if (!value) return Object.values(counts).reduce((a, b) => a + b, 0);
    if (value === "pending") return (counts["New Request"] ?? 0) + (counts.Contacted ?? 0);
    return counts[value] ?? 0;
  };
  const items = data?.items ?? [];

  return (
    <div className="rounded-md border border-navy-900/10 bg-white">
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-navy-900/8 px-3 pt-3 sm:px-4" role="tablist" aria-label="Appointment status">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={status === t.value}
            onClick={() => resetPage(setStatus)(t.value)}
            className={cn(
              "-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors",
              status === t.value ? "border-navy-900 text-navy-900" : "border-transparent text-muted hover:text-navy-900",
            )}
          >
            {t.label}
            <span className="rounded-full bg-navy-50 px-2 py-0.5 text-xs text-navy-800 tabular-nums">{countFor(t.value)}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-b border-navy-900/8 p-4 sm:p-5 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => resetPage(setQ)(e.target.value)}
            placeholder="Search name, company, email, phone or appointment ID"
            aria-label="Search appointments"
            className={cn(selectCls, "w-full pl-9")}
          />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 lg:flex">
          <select value={meetingType} onChange={(e) => resetPage(setMeetingType)(e.target.value)} className={selectCls} aria-label="Filter by meeting type">
            <option value="">All types</option>
            {MEETING_TYPES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <select value={country} onChange={(e) => resetPage(setCountry)(e.target.value)} className={cn(selectCls, "lg:max-w-44")} aria-label="Filter by country">
            <option value="">All countries</option>
            {data?.facets.countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <Button variant="outline" onClick={() => void reload()} aria-label="Refresh" className="h-10 w-10 px-0">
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
        <EmptyState
          title="No appointment requests found"
          description={q || status || meetingType || country ? "Try adjusting your search or filters." : "Meeting requests from the website will appear here."}
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy-900/8 bg-salt text-xs font-semibold tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Request</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Requested slot</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Received</th>
                </tr>
              </thead>
              <tbody className={cn("divide-y divide-navy-900/8", loading && "opacity-60")}>
                {items.map((a) => (
                  <tr key={a.id} onClick={() => setOpenId(a.id)} className="cursor-pointer hover:bg-salt">
                    <td className="px-5 py-3.5">
                      <button type="button" className="font-mono text-[13px] font-semibold text-navy-800 hover:underline" onClick={() => setOpenId(a.id)}>
                        {a.appointmentId}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{a.fullName}</p>
                      <p className="text-xs text-muted">
                        {a.companyName} · {a.country}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="text-navy-900">
                        {formatCalendarDate(a.preferredDate)}, {a.preferredTime}
                      </p>
                      <p className="text-xs text-muted">{a.timeZone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-navy-900">{a.meetingType}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs whitespace-nowrap text-muted">{formatDateTime(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className={cn("divide-y divide-navy-900/8 md:hidden", loading && "opacity-60")}>
            {items.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => setOpenId(a.id)} className="block w-full px-4 py-4 text-left hover:bg-salt">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">{a.fullName}</p>
                      <p className="truncate text-xs text-muted">{a.companyName}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="mt-2 text-[13px] text-navy-900">
                    {formatCalendarDate(a.preferredDate)}, {a.preferredTime} ({a.timeZone})
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {a.appointmentId} · {a.meetingType}
                  </p>
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={data?.page ?? 1} pages={data?.pages ?? 1} total={data?.total ?? 0} onChange={setPage} />
        </>
      )}

      <AppointmentDetail id={openId} initial={items.find((x) => x.id === openId) ?? null} onClose={closeDetail} onUpdated={onUpdated} onDeleted={onDeleted} />
    </div>
  );
}

function AppointmentDetail({
  id,
  initial,
  onClose,
  onUpdated,
  onDeleted,
}: {
  id: string | null;
  initial: AppointmentDTO | null;
  onClose: () => void;
  onUpdated: (a: AppointmentDTO) => void;
  onDeleted: (id: string) => void;
}) {
  const [appointment, setAppointment] = useState<AppointmentDTO | null>(initial);
  const [notes, setNotes] = useState(initial?.adminNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (id !== loadedFor) {
    setLoadedFor(id);
    setAppointment(initial);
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
    apiFetch<AppointmentDTO>(`/api/admin/appointments/${id}`)
      .then((a) => {
        if (cancelled) return;
        setAppointment(a);
        setNotes(a.adminNotes);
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
    if (!appointment) return;
    setSaving(true);
    try {
      const updated = await apiFetch<AppointmentDTO>(`/api/admin/appointments/${appointment.id}`, { method: "PATCH", json: patch });
      setAppointment(updated);
      onUpdated(updated);
      toast.success(message);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!appointment) return;
    try {
      await apiFetch(`/api/admin/appointments/${appointment.id}`, { method: "DELETE" });
      toast.success("Appointment request deleted");
      setConfirmDelete(false);
      onDeleted(appointment.id);
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const a = appointment;
  return (
    <>
      <Modal
        open={!!id}
        onClose={onClose}
        title={a ? a.fullName : "Appointment request"}
        description={a ? `${a.appointmentId} · received ${formatDateTime(a.createdAt)}` : undefined}
        dismissible={!saving}
      >
        {!a ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label htmlFor="appointment-status" className="text-sm font-semibold text-navy-900">
                Status
              </label>
              <select
                id="appointment-status"
                value={a.status}
                disabled={saving}
                onChange={(ev) => void update({ status: ev.target.value }, "Status updated")}
                className={cn(selectCls, "sm:w-56")}
              >
                {APPOINTMENT_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {saving && <Spinner />}
            </div>
            <p className="rounded-[3px] border border-gold-500/30 bg-gold-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-navy-900">
              The buyer only requested this slot. Confirm the time with them directly before marking it as <strong>Confirmed</strong>.
            </p>

            <ContactActions
              name={a.fullName}
              email={a.email}
              phone={a.phone}
              whatsappMessage={adminReplyMessage(a.fullName.split(" ")[0], a.appointmentId)}
            />

            <dl className="divide-y divide-navy-900/8 border-y border-navy-900/8">
              <DetailRow label="Company">{a.companyName}</DetailRow>
              <DetailRow label="Email">{a.email}</DetailRow>
              <DetailRow label="Phone / WhatsApp">{a.phone}</DetailRow>
              <DetailRow label="Country">{a.country}</DetailRow>
              <DetailRow label="Preferred date">{formatCalendarDate(a.preferredDate)}</DetailRow>
              <DetailRow label="Preferred time">
                {a.preferredTime} ({a.timeZone})
              </DetailRow>
              <DetailRow label="Meeting type">{a.meetingType}</DetailRow>
              <DetailRow label="Purpose">{a.meetingPurpose && <span className="whitespace-pre-line">{a.meetingPurpose}</span>}</DetailRow>
              <DetailRow label="Message">{a.message && <span className="whitespace-pre-line">{a.message}</span>}</DetailRow>
              <DetailRow label="Last updated">{formatDateTime(a.updatedAt)}</DetailRow>
            </dl>

            <div>
              <label htmlFor="appointment-notes" className="text-sm font-semibold text-navy-900">
                Internal notes
              </label>
              <p className="text-xs text-muted">Only visible to admins.</p>
              <textarea
                id="appointment-notes"
                value={notes}
                onChange={(ev) => setNotes(ev.target.value)}
                rows={4}
                maxLength={5000}
                className="mt-2 w-full rounded-[3px] border border-navy-900/15 bg-white px-3 py-2.5 text-sm text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
              />
              <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <Button variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-4 w-4" /> Delete request
                </Button>
                <Button onClick={() => void update({ adminNotes: notes }, "Notes saved")} disabled={saving || notes === a.adminNotes}>
                  Save notes
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this appointment request?"
        message={
          <>
            Request <strong>{a?.appointmentId}</strong> from {a?.fullName} will be permanently deleted. This cannot be undone.
          </>
        }
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />
    </>
  );
}
