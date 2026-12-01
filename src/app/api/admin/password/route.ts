import bcrypt from "bcryptjs";
import { ApiError, handle, ok, parseJson } from "@/lib/api";
import { clearSessionCookie, hashPassword, requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { changePasswordSchema } from "@/lib/validation/admin";
import { Admin } from "@/models/Admin";

export const POST = handle(async (req) => {
  const session = await requireAdminApi(req);
  const body = await parseJson(req, changePasswordSchema);
  const admin = await Admin.findById(session.id).select("+passwordHash");
  if (!admin) throw new ApiError(404, "Account not found.");
  if (!(await bcrypt.compare(body.currentPassword, admin.passwordHash))) {
    throw new ApiError(422, "Please check the highlighted fields.", { currentPassword: ["Current password is incorrect"] });
  }
  admin.passwordHash = await hashPassword(body.newPassword);
  admin.sessionVersion = (admin.sessionVersion ?? 1) + 1;
  await admin.save();
  await clearSessionCookie();
  logger.info("Admin password changed", { adminId: session.id });
  return ok({ changed: true });
});
