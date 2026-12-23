import { passThrough } from "../../../lib-functions/upstream.js";

/** GET /api/share/<token> → SERVER GET /share/:token (the document JSON the share page renders).
 * Same-origin for the page, so the API needs no CORS entry for this domain. 410/404 pass through. */
export async function onRequestGet({ params, env }) {
  return passThrough(env, `/share/${encodeURIComponent(String(params.token))}`, "application/json");
}
