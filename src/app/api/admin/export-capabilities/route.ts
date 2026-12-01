import { handle, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate";
import { toExportDTO } from "@/lib/serializers";
import { deleteStoredFiles, removedKeys } from "@/lib/storage";
import { exportCapabilitySchema } from "@/lib/validation/admin";
import { ExportCapability } from "@/models/ExportCapability";

export const GET = handle(async (req) => {
  await requireAdminApi(req);
  await connectDB();
  const doc = await ExportCapability.findOne({ singleton: "export" }).lean();
  return ok(toExportDTO(doc));
});

export const PUT = handle(async (req) => {
  const session = await requireAdminApi(req);
  const input = await parseJson(req, exportCapabilitySchema);
  await connectDB();
  const before = await ExportCapability.findOne({ singleton: "export" }).lean();
  const doc = await ExportCapability.findOneAndUpdate(
    { singleton: "export" },
    { $set: input },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  const beforeDto = toExportDTO(before);
  await deleteStoredFiles(removedKeys(before ? beforeDto.shipmentImages : [], input.shipmentImages));
  logger.info("Export capabilities updated", { adminId: session.id });
  revalidatePublicSite();
  return ok(toExportDTO(doc));
});
