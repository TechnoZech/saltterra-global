import { ApiError, handle, isValidObjectId, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { toAppointmentDTO } from "@/lib/serializers";
import { appointmentUpdateSchema } from "@/lib/validation/appointment";
import { Appointment } from "@/models/Appointment";

type Ctx = { params: Promise<{ id: string }> };

async function resolveId(ctx: Ctx) {
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) throw new ApiError(404, "Appointment not found.");
  return id;
}

export const GET = handle<Ctx>(async (req, ctx) => {
  await requireAdminApi(req);
  const id = await resolveId(ctx);
  await connectDB();
  const doc = await Appointment.findById(id).lean();
  if (!doc) throw new ApiError(404, "Appointment not found.");
  return ok(toAppointmentDTO(doc));
});

export const PATCH = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  const update = await parseJson(req, appointmentUpdateSchema);
  await connectDB();
  const doc = await Appointment.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Appointment not found.");
  logger.info("Appointment updated", { appointmentId: doc.appointmentId, adminId: session.id, status: update.status });
  return ok(toAppointmentDTO(doc));
});

export const DELETE = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  await connectDB();
  const doc = await Appointment.findByIdAndDelete(id).lean();
  if (!doc) throw new ApiError(404, "Appointment not found.");
  logger.info("Appointment deleted", { appointmentId: doc.appointmentId, adminId: session.id });
  return ok({ deleted: true });
});
