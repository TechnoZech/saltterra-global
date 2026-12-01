import { env } from "@/lib/env";
import { readLocalFile } from "@/lib/storage/local";
import { detectFileType } from "@/lib/storage/validation";

type Ctx = { params: Promise<{ key: string[] }> };

/** Serves files written by the local storage adapter. Not used when an external provider is configured. */
export async function GET(_req: Request, ctx: Ctx) {
  if (env.storageProvider !== "local") return new Response("Not found", { status: 404 });
  const { key } = await ctx.params;
  const joined = key.join("/");
  const data = await readLocalFile(joined);
  if (!data) return new Response("Not found", { status: 404 });

  const type = detectFileType(data);
  if (!type) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": type.mime,
      "Content-Length": String(data.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
