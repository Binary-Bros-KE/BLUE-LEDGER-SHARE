import { PoweredByFooter } from "@/components/PoweredByFooter";
import { SharedDocumentPage } from "./SharedDocumentPage";

// The app is a static export (Cloudflare Pages): one page is built here, and public/_redirects serves
// it for every /r/<token> link. SharedDocumentPage reads the real token from the address bar.
export const dynamicParams = false;

export function generateStaticParams(): Array<{ token: string }> {
  return [{ token: "_" }];
}

export default function SharedDocumentRoute() {
  // Rendered at build time, so MARKETING_SITE_URL (a build-time, non-browser variable) still applies.
  return <SharedDocumentPage footer={<PoweredByFooter />} />;
}
