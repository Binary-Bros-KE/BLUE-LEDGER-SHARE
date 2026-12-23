import { passThrough } from "../../../lib-functions/upstream.js";

/** GET /api/print/<token> → SERVER GET /share/:token/print. The hidden print iframe
 * (DocumentActions.tsx) must be same-origin with this app: calling .print() on a cross-origin
 * iframe's contentWindow throws a SecurityError. */
export async function onRequestGet({ params, env }) {
  return passThrough(env, `/share/${encodeURIComponent(String(params.token))}/print`, "text/html; charset=utf-8");
}
