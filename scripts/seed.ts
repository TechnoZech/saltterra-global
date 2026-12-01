/**
 * Idempotent database seed. Safe to run repeatedly — it only inserts records that do not exist
 * and never overwrites content edited in the admin panel.
 *
 * Usage: npm run seed
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { DEFAULT_COMPANY, DEFAULT_EXPORT_CAPABILITY } from "../src/data/company";
import { DEFAULT_PRODUCTS } from "../src/data/products";
import { Admin } from "../src/models/Admin";
import { Appointment } from "../src/models/Appointment";
import { Certificate } from "../src/models/Certificate";
import { Enquiry } from "../src/models/Enquiry";
import { CompanySettings } from "../src/models/CompanySettings";
import { ExportCapability } from "../src/models/ExportCapability";
import { Product } from "../src/models/Product";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Run with: npm run seed");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log("Connected to MongoDB");

  await Promise.all([
    Admin.syncIndexes(),
    Product.syncIndexes(),
    Certificate.syncIndexes(),
    CompanySettings.syncIndexes(),
    ExportCapability.syncIndexes(),
    Enquiry.syncIndexes(),
    Appointment.syncIndexes(),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { updatedAt: _u, ...company } = DEFAULT_COMPANY;
  const settings = await CompanySettings.updateOne(
    { singleton: "company" },
    { $setOnInsert: { singleton: "company", ...company } },
    { upsert: true },
  );
  console.log(settings.upsertedCount ? "Company settings created" : "Company settings already exist");

  const exportCap = await ExportCapability.updateOne(
    { singleton: "export" },
    { $setOnInsert: { singleton: "export", ...DEFAULT_EXPORT_CAPABILITY } },
    { upsert: true },
  );
  console.log(exportCap.upsertedCount ? "Export capabilities created" : "Export capabilities already exist");

  let createdProducts = 0;
  for (const product of DEFAULT_PRODUCTS) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, ...data } = product;
    const res = await Product.updateOne({ slug: data.slug }, { $setOnInsert: data }, { upsert: true });
    createdProducts += res.upsertedCount;
  }
  console.log(`Products: ${createdProducts} created, ${DEFAULT_PRODUCTS.length - createdProducts} already existed`);

  if ((await Certificate.estimatedDocumentCount()) === 0) {
    await Certificate.insertMany([
      { title: "FSSAI License", type: "FSSAI", issuingAuthority: "Food Safety and Standards Authority of India", status: "pending", isPublished: false, displayOrder: 1 },
      { title: "ISO Certification", type: "ISO", status: "pending", isPublished: false, displayOrder: 2 },
      { title: "Other Certification", type: "Other", status: "pending", isPublished: false, displayOrder: 3 },
    ]);
    console.log("Certificate placeholders created (unpublished — upload documents in Admin → Certifications)");
  }

  if ((await Admin.estimatedDocumentCount()) === 0) {
    const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? "";
    if (email && password.length >= 12) {
      await Admin.create({ email, name: process.env.ADMIN_NAME || "Administrator", passwordHash: await bcrypt.hash(password, 12) });
      console.log(`Admin account created for ${email}`);
    } else {
      console.warn("No admin created: set ADMIN_EMAIL and ADMIN_PASSWORD (min 12 characters).");
    }
  } else {
    console.log("Admin account already exists");
  }

  await mongoose.disconnect();
  console.log("Seed complete");
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
