import { createBreadcrumbData } from "@/lib/seo";

export function BreadcrumbJsonLd({ name, path }: { name: string; path: string }) {
  const data = createBreadcrumbData(name, path);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
