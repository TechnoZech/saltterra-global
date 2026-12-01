import "server-only";
import { revalidatePath } from "next/cache";

/** Refreshes all statically rendered public pages after admin content changes. */
export function revalidatePublicSite() {
  revalidatePath("/", "layout");
}
