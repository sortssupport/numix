import type { ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { createPageData, type PageSchemaType } from "@/lib/seo";

export function ContentPage({
  title,
  intro,
  path,
  schemaType = "WebPage",
  children,
}: {
  title: string;
  intro: string;
  /** The page's own path, used for its structured data. */
  path: string;
  schemaType?: PageSchemaType;
  children: ReactNode;
}) {
  return (
    <main className="content-page page-width">
      <JsonLd data={createPageData({ name: title, description: intro, path, type: schemaType })} />
      <header className="tool-page-intro">
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      <div className="content-page-body">{children}</div>
    </main>
  );
}
