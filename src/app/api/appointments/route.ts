import { ApiError, handle, ok, parseJson } from "@/lib/api";
import { generateReferenceId } from "@/lib/ids";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { assertHuman, guardPublicSubmission, isDuplicateKeyError } from "@/lib/submissions";
import { appointmentSubmissionSchema } from "@/lib/validation/appointment";
import { Appointment } from "@/models/Appointment";

export const POST = handle(async (req) => {
  const guard = guardPublicSubmission(req, "appointment");
  if (guard instanceof Response) return guard;

  const body = await parseJson(req, appointmentSubmissionSchema);
  assertHuman(body);
  await connectDB();

  if (body.submissionToken) {
    const existing = await Appointment.findOne({ submissionToken: body.submissionToken }).select("appointmentId").lean();
    if (existing) return ok({ appointmentId: existing.appointmentId, duplicate: true });
  }

  const record = {
    fullName: body.fullName,
    companyName: body.companyName ?? "",
    email: body.email,
    phone: body.phone ?? "",
    country: body.country ?? "",
    preferredDate: body.preferredDate ?? "",
    preferredTime: body.preferredTime ?? "",
    timeZone: body.timeZone,
    meetingType: body.meetingType ?? "",
    meetingPurpose: body.meetingPurpose ?? "",
    message: body.message ?? "",
    submissionToken: body.submissionToken,
    ipHash: guard.ipHash,
    userAgent: guard.userAgent,
  };

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const doc = await Appointment.create({ ...record, appointmentId: generateReferenceId("A") });
      logger.info("Appointment request created", { appointmentId: doc.appointmentId });
      return ok({ appointmentId: doc.appointmentId }, { status: 201 });
    } catch (err) {
      if (isDuplicateKeyError(err, "submissionToken") && body.submissionToken) {
        const existing = await Appointment.findOne({ submissionToken: body.submissionToken }).select("appointmentId").lean();
        if (existing) return ok({ appointmentId: existing.appointmentId, duplicate: true });
      }
      if (!isDuplicateKeyError(err, "appointmentId")) throw err;
    }
  }
  throw new ApiError(500, "Could not generate a reference ID. Please try again.");
});
