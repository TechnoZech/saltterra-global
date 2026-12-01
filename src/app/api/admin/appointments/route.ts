import type { FilterQuery } from "mongoose";
import { handle, ok } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { APPOINTMENT_STATUSES, PENDING_APPOINTMENT_STATUSES } from "@/lib/constants";
import { connectDB } from "@/lib/mongodb";
import { toAppointmentDTO } from "@/lib/serializers";
import { escapeRegex } from "@/lib/utils";
import { Appointment, type AppointmentDoc } from "@/models/Appointment";

export const GET = handle(async (req) => {
  await requireAdminApi(req);
  await connectDB();
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const pageSize = Math.min(50, Math.max(5, Number(sp.get("pageSize")) || 20));

  const filter: FilterQuery<AppointmentDoc> = {};
  const status = sp.get("status");
  if (status === "pending") filter.status = { $in: PENDING_APPOINTMENT_STATUSES };
  else if (status && (APPOINTMENT_STATUSES as readonly string[]).includes(status)) filter.status = status;
  const meetingType = sp.get("meetingType");
  if (meetingType) filter.meetingType = meetingType.slice(0, 40);
  const country = sp.get("country");
  if (country) filter.country = country.slice(0, 80);
  const q = sp.get("q")?.trim().slice(0, 100);
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: rx }, { companyName: rx }, { email: rx }, { appointmentId: rx }, { phone: rx }];
  }

  const [docs, total, countries, counts] = await Promise.all([
    Appointment.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Appointment.countDocuments(filter),
    Appointment.distinct("country"),
    Appointment.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  return ok({
    items: docs.map(toAppointmentDTO),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
    facets: {
      countries: countries.filter(Boolean).sort(),
      statusCounts: Object.fromEntries(counts.map((c) => [c._id, c.count])),
    },
  });
});
