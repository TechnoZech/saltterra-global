import { z } from "zod";
import { APPOINTMENT_STATUSES, MEETING_TYPES } from "@/lib/constants";
import { COUNTRY_SET } from "@/lib/countries";
import {
  emailField,
  isValidPhone,
  isValidTimeZone,
  nowTimeInTimeZone,
  optionalText,
  todayInTimeZone,
} from "@/lib/validation/common";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const appointmentFormSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name").max(120),
    companyName: optionalText(160),
    email: emailField("Enter a valid business email address"),
    phone: z
      .string()
      .trim()
      .refine((v) => v === "" || isValidPhone(v), "Enter a valid phone number with country code")
      .optional(),
    country: z
      .string()
      .trim()
      .refine((v) => v === "" || COUNTRY_SET.has(v), "Please select a country from the list")
      .optional(),
    preferredDate: z
      .string()
      .refine((v) => v === "" || DATE_PATTERN.test(v), "Select a valid date")
      .optional(),
    preferredTime: z
      .string()
      .refine((v) => v === "" || TIME_PATTERN.test(v), "Select a valid time")
      .optional(),
    timeZone: z.string().trim().min(1, "Select a time zone").refine(isValidTimeZone, "Select a valid time zone"),
    meetingType: z.enum([...MEETING_TYPES, ""]).optional(),
    meetingPurpose: optionalText(300),
    message: optionalText(3000),
  })
  .superRefine((v, ctx) => {
    if (!v.preferredDate || !isValidTimeZone(v.timeZone)) return;
    const today = todayInTimeZone(v.timeZone);
    if (v.preferredDate < today) {
      ctx.addIssue({ code: "custom", path: ["preferredDate"], message: "Please choose today or a future date" });
      return;
    }
    const max = new Date();
    max.setFullYear(max.getFullYear() + 1);
    if (v.preferredDate > todayInTimeZone(v.timeZone, max)) {
      ctx.addIssue({ code: "custom", path: ["preferredDate"], message: "Please choose a date within the next 12 months" });
    }
    if (v.preferredDate === today && v.preferredTime && v.preferredTime <= nowTimeInTimeZone(v.timeZone)) {
      ctx.addIssue({ code: "custom", path: ["preferredTime"], message: "This time has already passed in the selected time zone" });
    }
  });

export type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;

export const appointmentSubmissionSchema = z.intersection(
  appointmentFormSchema,
  z.object({
    submissionToken: z.uuid().optional(),
    website: z.string().max(200).optional(),
    startedAt: z.number().int().optional(),
  }),
);

export const appointmentUpdateSchema = z
  .object({
    status: z.enum(APPOINTMENT_STATUSES).optional(),
    adminNotes: z.string().max(5000).optional(),
  })
  .refine((v) => v.status !== undefined || v.adminNotes !== undefined, "Nothing to update");
