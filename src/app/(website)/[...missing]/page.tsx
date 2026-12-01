import { notFound } from "next/navigation";

/** Renders unknown public URLs inside the website layout, using (website)/not-found.tsx. */
export default function MissingPage() {
  notFound();
}
