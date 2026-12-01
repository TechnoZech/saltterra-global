import { digitsOnly } from "@/lib/utils";

export function whatsappUrl(number: string, message?: string) {
  const base = `https://wa.me/${digitsOnly(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

function line(label: string, value?: string | null) {
  return `${label}: ${value && value.trim() ? value.trim() : "—"}`;
}

export type QuoteWhatsAppData = {
  enquiryId: string;
  fullName: string;
  companyName: string;
  country: string;
  productInterestedIn: string;
  estimatedQuantity?: string;
  quantityUnit?: string;
  destinationPort?: string;
};

export function quoteWhatsAppMessage(d: QuoteWhatsAppData) {
  const quantity = d.estimatedQuantity ? `${d.estimatedQuantity}${d.quantityUnit ? ` ${d.quantityUnit}` : ""}` : "";
  return [
    "Hello SaltTerra Global,",
    "",
    "I have submitted a quote request through your website.",
    "",
    line("Enquiry ID", d.enquiryId),
    line("Name", d.fullName),
    line("Company", d.companyName),
    line("Country", d.country),
    line("Product", d.productInterestedIn),
    line("Quantity", quantity),
    line("Destination", d.destinationPort),
    "",
    "I would like to discuss my requirements further.",
  ].join("\n");
}

export type AppointmentWhatsAppData = {
  appointmentId: string;
  fullName: string;
  companyName?: string;
  preferredDate?: string;
  preferredTime?: string;
  timeZone?: string;
  meetingType?: string;
};

export function appointmentWhatsAppMessage(d: AppointmentWhatsAppData) {
  return [
    "Hello SaltTerra Global,",
    "",
    "I have submitted an appointment request through your website.",
    "",
    line("Reference ID", d.appointmentId),
    line("Name", d.fullName),
    line("Company", d.companyName),
    line("Preferred Date", d.preferredDate),
    line("Preferred Time", d.preferredTime),
    line("Time Zone", d.timeZone),
    line("Meeting Type", d.meetingType),
    "",
    "I would like to discuss the meeting further.",
  ].join("\n");
}

/** Message used by admins when replying to a buyer from the dashboard. */
export function adminReplyMessage(name: string, reference: string) {
  return `Hello ${name},\n\nThank you for contacting SaltTerra Global (Ref: ${reference}). `;
}
