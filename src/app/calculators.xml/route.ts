import { childSitemapResponse } from "@/lib/sitemap-xml";

export const dynamic = "force-static";

export function GET() {
  return childSitemapResponse("calculators");
}
