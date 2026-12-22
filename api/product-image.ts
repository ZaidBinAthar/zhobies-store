import type { VercelRequest, VercelResponse } from "@vercel/node";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL ?? "");

// Serves a product photo as a real public HTTPS image URL.
// Uploaded photos are stored as base64 data URLs, which have no web address,
// so this endpoint decodes them on the fly for WhatsApp's crawler.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const idParam = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  const id = Number(idParam);

  if (!idParam || Number.isNaN(id)) {
    res.status(400).send("Missing or invalid id");
    return;
  }

  try {
    const rows = (await sql`
      SELECT image FROM products WHERE id = ${id} LIMIT 1
    `) as Array<{ image: string | null }>;

    const image = rows[0]?.image;
    if (!image) {
      res.status(404).send("Not found");
      return;
    }

    // base64 data URL -> decode and stream the bytes
    const dataUrl = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s.exec(image);
    if (dataUrl) {
      const buffer = Buffer.from(dataUrl[2], "base64");
      res.setHeader("Content-Type", dataUrl[1]);
      res.setHeader("Cache-Control", "public, max-age=86400, immutable");
      res.status(200).send(buffer);
      return;
    }

    // Already a public URL -> redirect to it
    if (/^https?:\/\//i.test(image)) {
      res.redirect(302, image);
      return;
    }

    // Root-relative asset (e.g. /collection-formal.jpg) -> serve from this origin
    const protocol = (req.headers["x-forwarded-proto"] as string) || "https";
    const host =
      (req.headers["x-forwarded-host"] as string) || (req.headers.host as string) || "";
    const path = image.startsWith("/") ? image : `/${image}`;
    res.redirect(302, `${protocol}://${host}${path}`);
  } catch (err) {
    console.error("product-image error:", err);
    res.status(500).send("Internal server error");
  }
}
