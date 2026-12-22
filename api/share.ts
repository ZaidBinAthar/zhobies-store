import type { VercelRequest, VercelResponse } from "@vercel/node";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL ?? "");

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Returns a lightweight HTML page carrying per-product Open Graph tags.
// WhatsApp crawls this (it does not run JavaScript) and renders a preview
// card showing the product photo, name and description. Humans are redirected
// to the real product page.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const protocol = (req.headers["x-forwarded-proto"] as string) || "https";
  const host =
    (req.headers["x-forwarded-host"] as string) || (req.headers.host as string) || "";
  const origin = `${protocol}://${host}`;

  const idParam = Array.isArray(req.query.id) ? req.query.id[0] : req.query.id;
  const id = Number(idParam);

  if (!idParam || Number.isNaN(id)) {
    res.redirect(302, "/products");
    return;
  }

  try {
    const rows = (await sql`
      SELECT name, description, image FROM products WHERE id = ${id} LIMIT 1
    `) as Array<{ name: string | null; description: string | null; image: string | null }>;

    const product = rows[0];
    if (!product) {
      res.redirect(302, "/products");
      return;
    }

    const title = String(product.name ?? "BinAfzal Wears");
    const description = String(product.description ?? "").slice(0, 200);

    // Absolute HTTPS image URL WhatsApp can fetch
    const image = product.image ?? "";
    let imageUrl: string;
    if (!image) {
      imageUrl = `${origin}/collection-formal.jpg`;
    } else if (/^https?:\/\//i.test(image)) {
      imageUrl = image;
    } else if (image.startsWith("data:")) {
      imageUrl = `${origin}/api/product-image?id=${id}`;
    } else {
      imageUrl = `${origin}${image.startsWith("/") ? "" : "/"}${image}`;
    }

    const productUrl = `${origin}/products/${id}`;
    const safe = (value: string) => escapeHtml(value);

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300");
    res.status(200).send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${safe(title)} | BinAfzal Wears</title>
    <meta property="og:type" content="product" />
    <meta property="og:title" content="${safe(title)}" />
    <meta property="og:description" content="${safe(description)}" />
    <meta property="og:url" content="${safe(productUrl)}" />
    <meta property="og:image" content="${safe(imageUrl)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="1200" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safe(title)}" />
    <meta name="twitter:description" content="${safe(description)}" />
    <meta name="twitter:image" content="${safe(imageUrl)}" />
    <meta http-equiv="refresh" content="0; url=${safe(productUrl)}" />
  </head>
  <body>
    <p>
      Redirecting to <a href="${safe(productUrl)}">${safe(title)}</a>…
    </p>
  </body>
</html>`);
  } catch (err) {
    console.error("share error:", err);
    res.redirect(302, "/products");
  }
}
