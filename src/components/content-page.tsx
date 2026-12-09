import type { ReactNode } from "react";

export function ContentPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main className="content-page page-width">
      <header className="tool-page-intro">
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      <div className="content-page-body">{children}</div>
    </main>
  );
}
