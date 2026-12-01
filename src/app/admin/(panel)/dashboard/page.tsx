import { ArrowRight, Award, CalendarClock, CalendarDays, Inbox, MessageSquareQuote, Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { PENDING_APPOINTMENT_STATUSES } from "@/lib/constants";
import { connectDB } from "@/lib/mongodb";
import { toAppointmentDTO, toEnquiryDTO } from "@/lib/serializers";
import { formatDateTime } from "@/lib/utils";
import { Appointment } from "@/models/Appointment";
import { Certificate } from "@/models/Certificate";
import { Enquiry } from "@/models/Enquiry";
import { Product } from "@/models/Product";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  await connectDB();
  const [totalEnquiries, newEnquiries, totalAppointments, pendingAppointments, totalProducts, publishedCertificates, recentEnquiries, recentAppointments] =
    await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "New" }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: { $in: [...PENDING_APPOINTMENT_STATUSES] } }),
      Product.countDocuments(),
      Certificate.countDocuments({ isPublished: true }),
      Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
      Appointment.find().sort({ createdAt: -1 }).limit(6).lean(),
    ]);

  const stats = [
    { label: "Total enquiries", value: totalEnquiries, icon: MessageSquareQuote, href: "/admin/enquiries" },
    { label: "New enquiries", value: newEnquiries, icon: Inbox, href: "/admin/enquiries?status=New", highlight: newEnquiries > 0 },
    { label: "Total appointments", value: totalAppointments, icon: CalendarDays, href: "/admin/appointments" },
    { label: "Pending appointments", value: pendingAppointments, icon: CalendarClock, href: "/admin/appointments?status=pending", highlight: pendingAppointments > 0 },
    { label: "Total products", value: totalProducts, icon: Package, href: "/admin/products" },
    { label: "Published certificates", value: publishedCertificates, icon: Award, href: "/admin/certifications" },
  ];

  const enquiries = recentEnquiries.map(toEnquiryDTO);
  const appointments = recentAppointments.map(toAppointmentDTO);

  return (
    <>
      <AdminPageHeader title={`Welcome, ${admin.name.split(" ")[0]}`} description="Overview of enquiries, appointment requests and website content." />

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <li key={s.label}>
            <Link
              href={s.href}
              className="group flex h-full flex-col rounded-md border border-navy-900/10 bg-white p-4 transition-shadow hover:shadow-md sm:p-5"
            >
              <div className="flex items-center justify-between">
                <s.icon className="h-5 w-5 text-navy-700" aria-hidden />
                {s.highlight && <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden />}
              </div>
              <p className="mt-4 text-3xl font-extrabold text-navy-900 tabular-nums">{s.value}</p>
              <p className="mt-1 text-[13px] text-muted">{s.label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-md border border-navy-900/10 bg-white">
          <div className="flex items-center justify-between border-b border-navy-900/8 px-5 py-4">
            <h2 className="text-base font-bold text-navy-900">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-navy-950">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-navy-900/8">
              {enquiries.map((e) => (
                <li key={e.id}>
                  <Link href={`/admin/enquiries?open=${e.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-salt">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {e.fullName} <span className="font-normal text-muted">· {e.companyName}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {e.enquiryId} · {e.productInterestedIn} · {e.country}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={e.status} />
                      <span className="text-[11px] text-muted">{formatDateTime(e.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-md border border-navy-900/10 bg-white">
          <div className="flex items-center justify-between border-b border-navy-900/8 px-5 py-4">
            <h2 className="text-base font-bold text-navy-900">Recent appointment requests</h2>
            <Link href="/admin/appointments" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-navy-950">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {appointments.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No appointment requests yet.</p>
          ) : (
            <ul className="divide-y divide-navy-900/8">
              {appointments.map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/appointments?open=${a.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-salt">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {a.fullName} <span className="font-normal text-muted">· {a.companyName}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {a.preferredDate} {a.preferredTime} ({a.timeZone}) · {a.meetingType}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={a.status} />
                      <span className="text-[11px] text-muted">{formatDateTime(a.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
