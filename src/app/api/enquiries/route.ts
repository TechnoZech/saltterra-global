import { ApiError, handle, ok, parseJson } from "@/lib/api";
import { ENQUIRY_OTHER_PRODUCTS } from "@/lib/constants";
import { generateReferenceId } from "@/lib/ids";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { assertHuman, guardPublicSubmission, isDuplicateKeyError } from "@/lib/submissions";
import { enquirySubmissionSchema } from "@/lib/validation/enquiry";
import { Enquiry } from "@/models/Enquiry";
import { Product } from "@/models/Product";

export const POST = handle(async (req) => {
  const guard = guardPublicSubmission(req, "enquiry");
  if (guard instanceof Response) return guard;

  const body = await parseJson(req, enquirySubmissionSchema);
  assertHuman(body);
  await connectDB();

  if (body.submissionToken) {
    const existing = await Enquiry.findOne({ submissionToken: body.submissionToken }).select("enquiryId").lean();
    if (existing) return ok({ enquiryId: existing.enquiryId, duplicate: true });
  }

  if (body.productCategory === "other") {
    if (!ENQUIRY_OTHER_PRODUCTS.includes(body.productInterestedIn)) {
      throw new ApiError(422, "Please check the highlighted fields.", { productInterestedIn: ["Please select a product"] });
    }
  } else if ((await Product.estimatedDocumentCount()) > 0) {
    const exists = await Product.exists({ name: body.productInterestedIn, category: body.productCategory, isActive: true });
    if (!exists) {
      throw new ApiError(422, "Please check the highlighted fields.", { productInterestedIn: ["Please select a product from the list"] });
    }
  }

  const record = {
    fullName: body.fullName,
    companyName: body.companyName,
    email: body.email,
    phone: body.phone,
    country: body.country,
    productCategory: body.productCategory,
    productInterestedIn: body.productInterestedIn,
    estimatedQuantity: body.estimatedQuantity ?? "",
    quantityUnit: body.estimatedQuantity ? (body.quantityUnit ?? "") : "",
    packagingPreference: body.packagingPreference ?? "",
    destinationPort: body.destinationPort ?? "",
    message: body.message ?? "",
    source: body.source ?? "quote-modal",
    submissionToken: body.submissionToken,
    ipHash: guard.ipHash,
    userAgent: guard.userAgent,
  };

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const doc = await Enquiry.create({ ...record, enquiryId: generateReferenceId("Q") });
      logger.info("Enquiry created", { enquiryId: doc.enquiryId, source: record.source });
      return ok({ enquiryId: doc.enquiryId }, { status: 201 });
    } catch (err) {
      if (isDuplicateKeyError(err, "submissionToken") && body.submissionToken) {
        const existing = await Enquiry.findOne({ submissionToken: body.submissionToken }).select("enquiryId").lean();
        if (existing) return ok({ enquiryId: existing.enquiryId, duplicate: true });
      }
      if (!isDuplicateKeyError(err, "enquiryId")) throw err;
    }
  }
  throw new ApiError(500, "Could not generate a reference ID. Please try again.");
});
