import { handle, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate";
import { toSettingsDTO } from "@/lib/serializers";
import { deleteStoredFiles } from "@/lib/storage";
import { settingsSchema } from "@/lib/validation/admin";
import { CompanySettings } from "@/models/CompanySettings";

export const GET = handle(async (req) => {
  await requireAdminApi(req);
  await connectDB();
  const doc = await CompanySettings.findOne({ singleton: "company" }).lean();
  return ok(toSettingsDTO(doc));
});

export const PUT = handle(async (req) => {
  const session = await requireAdminApi(req);
  const input = await parseJson(req, settingsSchema);
  await connectDB();
  const before = await CompanySettings.findOne({ singleton: "company" }).lean();
  const doc = await CompanySettings.findOneAndUpdate(
    { singleton: "company" },
    { $set: input },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  if (before?.logo?.key && before.logo.key !== input.logo?.key) await deleteStoredFiles([before.logo.key]);
  logger.info("Company settings updated", { adminId: session.id });
  revalidatePublicSite();
  return ok(toSettingsDTO(doc));
});
