import { createBreadcrumbData, type BreadcrumbParent } from "@/lib/seo";

export function BreadcrumbJsonLd({
  name,
  path,
  parent,
}: {
  name: string;
  path: string;
  parent?: BreadcrumbParent | null;
}) {
  const data = createBreadcrumbData(name, path, parent);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
