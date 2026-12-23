// Cloudflare Pages Functions for the SHARE app. Only /api/* runs code; every other path is a
// static file. The API address comes from the Pages variable NEXT_PUBLIC_API_URL (set for both
// the build and Functions), with the live server as the fallback.
const DEFAULT_API_URL = "https://server.blueledgerpos.app";

export function apiUrl(env) {
  return (env && env.NEXT_PUBLIC_API_URL) || DEFAULT_API_URL;
}

/** Fetches `path` from the API and passes its status and body straight back, never cached. */
export async function passThrough(env, path, contentType) {
  try {
    const upstream = await fetch(`${apiUrl(env)}${path}`, { headers: { Accept: contentType } });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("Content-Type") || contentType, "Cache-Control": "no-store" },
    });
  } catch {
    return new Response("The document service could not be reached", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
