import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

let dbReady = false;

async function ensurePromotionsTable() {
  if (dbReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS promotions (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      promo_type VARCHAR(50) NOT NULL DEFAULT 'festival',
      discount_type VARCHAR(20) NOT NULL DEFAULT 'percentage',
      discount_value NUMERIC(12,2) NOT NULL DEFAULT 0,
      coupon_code VARCHAR(64),
      target_scope VARCHAR(30) NOT NULL DEFAULT 'all',
      target_category VARCHAR(100),
      target_product_ids INT[],
      min_order_amount NUMERIC(12,2) DEFAULT 0,
      max_discount_amount NUMERIC(12,2),
      usage_limit INT,
      usage_count INT NOT NULL DEFAULT 0,
      starts_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
      ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      banner_text VARCHAR(255),
      badge_text VARCHAR(64),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_promotions_coupon_code
    ON promotions (UPPER(coupon_code))
    WHERE coupon_code IS NOT NULL AND coupon_code <> ''
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_promotions_active_dates
    ON promotions (is_active, starts_at, ends_at)
  `;
  dbReady = true;
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

function mapRow(r: Record<string, any>) {
  const now = Date.now();
  const startsAt = r.starts_at ? new Date(r.starts_at).getTime() : now;
  const endsAt = r.ends_at ? new Date(r.ends_at).getTime() : now;
  const usageLimit = r.usage_limit !== null && r.usage_limit !== undefined ? Number(r.usage_limit) : null;
  const usageCount = Number(r.usage_count || 0);

  let status = "active";
  if (!r.is_active) status = "paused";
  else if (usageLimit !== null && usageCount >= usageLimit) status = "exhausted";
  else if (now < startsAt) status = "scheduled";
  else if (now > endsAt) status = "expired";

  return {
    id: r.id,
    title: r.title,
    description: r.description || "",
    promoType: r.promo_type,
    discountType: r.discount_type,
    discountValue: Number(r.discount_value),
    couponCode: r.coupon_code || "",
    targetScope: r.target_scope || "all",
    targetCategory: r.target_category || "",
    targetProductIds: Array.isArray(r.target_product_ids) ? r.target_product_ids.map(Number) : [],
    minOrderAmount: Number(r.min_order_amount || 0),
    maxDiscountAmount: r.max_discount_amount !== null && r.max_discount_amount !== undefined ? Number(r.max_discount_amount) : null,
    usageLimit,
    usageCount,
    startsAt: r.starts_at,
    endsAt: r.ends_at,
    isActive: r.is_active === true,
    bannerText: r.banner_text || "",
    badgeText: r.badge_text || "",
    status,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  try {
    await ensurePromotionsTable();
    const url = new URL(req.url);

    if (req.method === "GET") {
      const mode = url.searchParams.get("mode");
      if (mode === "admin") {
        const rows = await sql`
          SELECT * FROM promotions
          ORDER BY created_at DESC
        `;
        return json(200, { success: true, data: rows.map(mapRow) });
      }

      const rows = await sql`
        SELECT * FROM promotions
        WHERE is_active = TRUE
          AND starts_at <= NOW()
          AND ends_at >= NOW()
          AND (usage_limit IS NULL OR usage_count < usage_limit)
        ORDER BY discount_value DESC, created_at DESC
      `;
      return json(200, { success: true, data: rows.map(mapRow) });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const action = url.searchParams.get("action") || body.action;

      if (action === "apply") {
        const code = String(body.code || "").trim().toUpperCase();
        const subtotal = Number(body.subtotal || 0);
        const productId = body.productId ? Number(body.productId) : null;
        const category = body.category ? String(body.category).trim() : "";

        if (!code) {
          return json(400, { success: false, error: "Please enter a coupon code." });
        }

        const rows = await sql`
          SELECT * FROM promotions
          WHERE UPPER(coupon_code) = ${code}
          LIMIT 1
        `;

        if (rows.length === 0) {
          return json(404, { success: false, error: "Invalid coupon code." });
        }

        const promo = mapRow(rows[0]);
        if (promo.status === "paused") return json(400, { success: false, error: "This promotion is currently paused." });
        if (promo.status === "scheduled") return json(400, { success: false, error: "This promotion has not started yet." });
        if (promo.status === "expired") return json(400, { success: false, error: "This coupon code has expired." });
        if (promo.status === "exhausted") return json(400, { success: false, error: "This coupon code has reached its usage limit." });
        if (promo.minOrderAmount > 0 && subtotal < promo.minOrderAmount) {
          return json(400, {
            success: false,
            error: `Minimum order of PKR ${promo.minOrderAmount.toLocaleString()} required for this coupon.`,
          });
        }
        if (promo.targetScope === "category" && category && promo.targetCategory.toLowerCase() !== category.toLowerCase()) {
          return json(400, { success: false, error: `This coupon only applies to ${promo.targetCategory} items.` });
        }
        if (promo.targetScope === "product" && productId && !promo.targetProductIds.includes(productId)) {
          return json(400, { success: false, error: "This coupon does not apply to the selected product." });
        }

        let discountAmount = 0;
        if (promo.discountType === "percentage") {
          discountAmount = Math.round((subtotal * promo.discountValue) / 100);
          if (promo.maxDiscountAmount !== null && discountAmount > promo.maxDiscountAmount) {
            discountAmount = promo.maxDiscountAmount;
          }
        } else {
          discountAmount = Math.min(subtotal, Math.round(promo.discountValue));
        }

        return json(200, {
          success: true,
          data: {
            valid: true,
            discountAmount,
            finalTotal: Math.max(0, subtotal - discountAmount),
            promotion: promo,
          },
        });
      }

      if (action === "redeem") {
        const id = Number(body.id);
        if (!id) return json(400, { success: false, error: "Promotion ID is required." });
        const updated = await sql`
          UPDATE promotions
          SET usage_count = usage_count + 1, updated_at = NOW()
          WHERE id = ${id}
            AND is_active = TRUE
            AND starts_at <= NOW()
            AND ends_at >= NOW()
            AND (usage_limit IS NULL OR usage_count < usage_limit)
          RETURNING *
        `;
        if (updated.length === 0) {
          return json(400, { success: false, error: "Promotion is no longer valid or usage limit reached." });
        }
        return json(200, { success: true, data: mapRow(updated[0]) });
      }

      const {
        title,
        description,
        promoType = "festival",
        discountType = "percentage",
        discountValue,
        couponCode,
        targetScope = "all",
        targetCategory,
        targetProductIds,
        minOrderAmount = 0,
        maxDiscountAmount = null,
        usageLimit = null,
        startsAt,
        endsAt,
        isActive = true,
        bannerText,
        badgeText,
      } = body;

      if (!title || discountValue === undefined || !endsAt) {
        return json(400, { success: false, error: "Title, discount value, and expiry date are required." });
      }

      const cleanCode = couponCode ? String(couponCode).trim().toUpperCase() : null;
      const productIds = Array.isArray(targetProductIds) ? targetProductIds.map(Number).filter(Boolean) : [];

      const inserted = await sql`
        INSERT INTO promotions (
          title, description, promo_type, discount_type, discount_value,
          coupon_code, target_scope, target_category, target_product_ids,
          min_order_amount, max_discount_amount, usage_limit,
          starts_at, ends_at, is_active, banner_text, badge_text
        ) VALUES (
          ${String(title).trim()},
          ${description ? String(description).trim() : ""},
          ${promoType},
          ${discountType},
          ${Number(discountValue)},
          ${cleanCode},
          ${targetScope},
          ${targetCategory || null},
          ${productIds.length > 0 ? productIds : null},
          ${Number(minOrderAmount || 0)},
          ${maxDiscountAmount ? Number(maxDiscountAmount) : null},
          ${usageLimit ? Number(usageLimit) : null},
          ${startsAt ? new Date(startsAt).toISOString() : new Date().toISOString()},
          ${new Date(endsAt).toISOString()},
          ${isActive !== false},
          ${bannerText ? String(bannerText).trim() : ""},
          ${badgeText ? String(badgeText).trim() : ""}
        )
        RETURNING *
      `;

      return json(201, { success: true, data: mapRow(inserted[0]) });
    }

    if (req.method === "PUT") {
      const body = await req.json();
      const id = Number(body.id);
      if (!id) return json(400, { success: false, error: "Promotion ID is required." });

      const cleanCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : null;
      const productIds = Array.isArray(body.targetProductIds)
        ? body.targetProductIds.map(Number).filter(Boolean)
        : [];

      const updated = await sql`
        UPDATE promotions
        SET
          title = COALESCE(${body.title !== undefined ? String(body.title).trim() : null}, title),
          description = COALESCE(${body.description !== undefined ? String(body.description).trim() : null}, description),
          promo_type = COALESCE(${body.promoType ?? null}, promo_type),
          discount_type = COALESCE(${body.discountType ?? null}, discount_type),
          discount_value = COALESCE(${body.discountValue !== undefined ? Number(body.discountValue) : null}, discount_value),
          coupon_code = ${cleanCode},
          target_scope = COALESCE(${body.targetScope ?? null}, target_scope),
          target_category = ${body.targetCategory || null},
          target_product_ids = ${productIds.length > 0 ? productIds : null},
          min_order_amount = ${Number(body.minOrderAmount || 0)},
          max_discount_amount = ${body.maxDiscountAmount ? Number(body.maxDiscountAmount) : null},
          usage_limit = ${body.usageLimit ? Number(body.usageLimit) : null},
          starts_at = COALESCE(${body.startsAt ? new Date(body.startsAt).toISOString() : null}, starts_at),
          ends_at = COALESCE(${body.endsAt ? new Date(body.endsAt).toISOString() : null}, ends_at),
          is_active = COALESCE(${body.isActive !== undefined ? Boolean(body.isActive) : null}, is_active),
          banner_text = COALESCE(${body.bannerText !== undefined ? String(body.bannerText).trim() : null}, banner_text),
          badge_text = COALESCE(${body.badgeText !== undefined ? String(body.badgeText).trim() : null}, badge_text),
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `;

      if (updated.length === 0) return json(404, { success: false, error: "Promotion not found." });
      return json(200, { success: true, data: mapRow(updated[0]) });
    }

    if (req.method === "DELETE") {
      const id = Number(url.searchParams.get("id"));
      if (!id) return json(400, { success: false, error: "Promotion ID is required." });
      await sql`DELETE FROM promotions WHERE id = ${id}`;
      return json(200, { success: true });
    }

    return json(405, { success: false, error: "Method not allowed" });
  } catch (err: any) {
    console.error("Promotions API error:", err);
    return json(500, { success: false, error: err?.message || "Internal server error" });
  }
}
