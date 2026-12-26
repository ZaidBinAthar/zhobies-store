import type { VercelRequest, VercelResponse } from "@vercel/node";
import authHandler from "../functions/auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Translate VercelRequest into a standard web Request
  const protocol = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
  const url = `${protocol}://${host}${req.url}`;

  let body: string | undefined = undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
  }

  const webHeaders = new Headers();
  for (const [key, val] of Object.entries(req.headers)) {
    if (val !== undefined) {
      if (Array.isArray(val)) {
        val.forEach((v) => webHeaders.append(key, v));
      } else {
        webHeaders.set(key, val);
      }
    }
  }

  const webReq = new Request(url, {
    method: req.method,
    headers: webHeaders,
    body: body ? body : undefined,
  });

  const webResponse = await authHandler(webReq);

  // Forward all headers, preserving multiple Set-Cookie values (session cookies).
  const setCookies =
    typeof webResponse.headers.getSetCookie === "function"
      ? webResponse.headers.getSetCookie()
      : [];
  webResponse.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    res.setHeader(key, value);
  });
  if (setCookies.length > 0) {
    res.setHeader("set-cookie", setCookies);
  }

  const resText = await webResponse.text();
  res.status(webResponse.status).send(resText);
}

